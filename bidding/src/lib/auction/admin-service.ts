import type { AuctionStatus } from "@prisma/client";
import Decimal from "decimal.js";

import {
  assertCanStartAuction,
  assertValidBidDurationHours,
  isAuctionPastClose,
} from "@/lib/auction/auction-close-schedule";
import { closeDueAuctions } from "@/lib/auction/close-due-auctions";
import { nextAuctionStatusForAction } from "@/lib/auction/lifecycle";
import {
  openingBidSkipNote,
  placeAutomatedOpeningBid,
} from "@/lib/auction/opening-bid-automation";
import { publishAuctionClosed } from "@/lib/auction/events";
import {
  assertVendorEligibleForClientCuration,
  getHouseVendorCompanyId,
  isHouseVendorCompany,
} from "@/lib/auction/house-vendor";
import type { CurateQuoteInput } from "@/lib/auction/validation";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import {
  formatLocationSummary,
  parseRouteDetails,
  parseTiming,
  type RouteDetailsJson,
} from "@/lib/client-requirements/mappers";
import type { RequirementLocation } from "@/features/client-requirements/types";
import { nextStatusForAction } from "@/lib/client-requirements/lifecycle";
import { getTmsIntegrationConfig } from "@/lib/env";
import { buildCuratedAwardHandoffBody } from "@/lib/integration/award-handoff-mapper";
import { postAwardHandoff } from "@/lib/integration/tms-http-client";
import { awardHandoffBodySchema } from "@/lib/integration/tms-schemas";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";
import { parseMoneyAmount } from "@/lib/pricing/policy";

export type StartAuctionResult = {
  auctionId: string;
  loadRequirementId: string;
  requirementStatus: "AUCTION_LIVE" | "AUCTION_CLOSED";
  auctionStatus: AuctionStatus;
  scheduledCloseAt?: string;
  openingBidPlaced: boolean;
  /** Present when openingBidPlaced is false (ops misconfiguration or idempotent retry). */
  openingBidNote?: string;
};

function withOpeningBidFields(
  auto: Awaited<ReturnType<typeof placeAutomatedOpeningBid>>,
  base: Omit<StartAuctionResult, "openingBidPlaced" | "openingBidNote">,
): StartAuctionResult {
  if (auto.placed) {
    return { ...base, openingBidPlaced: true };
  }
  return {
    ...base,
    openingBidPlaced: false,
    openingBidNote: openingBidSkipNote(auto.reason),
  };
}

export async function startAuction(
  requirementId: string,
): Promise<StartAuctionResult> {
  const requirement = await prisma.loadRequirement.findUnique({
    where: { id: requirementId },
    include: { auction: true },
  });

  if (!requirement) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (!requirement.clientBudgetAmount) {
    throw new AppError(
      "Client budget is required before starting an auction.",
      {
        statusCode: 422,
        code: "CLIENT_BUDGET_REQUIRED",
        expose: true,
      },
    );
  }

  if (requirement.status === "AUCTION_LIVE" && requirement.auction) {
    if (isAuctionPastClose(requirement.auction)) {
      await closeAuction(requirement.auction.id);
    }
    const refreshed = await prisma.auction.findUnique({
      where: { id: requirement.auction.id },
    });
    if (refreshed?.status === "CLOSED") {
      throw new AppError("This auction has already closed.", {
        statusCode: 409,
        code: "AUCTION_CLOSED",
        expose: true,
      });
    }
    const auto = await placeAutomatedOpeningBid(requirement.auction.id);
    return withOpeningBidFields(auto, {
      auctionId: requirement.auction.id,
      loadRequirementId: requirement.id,
      requirementStatus: "AUCTION_LIVE",
      auctionStatus: requirement.auction.status,
      scheduledCloseAt: requirement.auction.scheduledCloseAt?.toISOString(),
    });
  }

  if (requirement.auction) {
    throw new AppError("An auction already exists for this requirement.", {
      statusCode: 409,
      code: "AUCTION_ALREADY_EXISTS",
      expose: true,
    });
  }

  const nextStatus = nextStatusForAction(requirement.status, "start_auction");
  const timing = parseTiming(requirement.timing);
  assertValidBidDurationHours(timing.bidDurationHours);
  if (!timing.pickupAt) {
    throw new AppError("Pickup date and time is required before starting an auction.", {
      statusCode: 422,
      code: "INVALID_PICKUP_AT",
      expose: true,
    });
  }
  const startedAt = new Date();
  const { scheduledCloseAt } = assertCanStartAuction({
    startedAt,
    bidDurationHours: timing.bidDurationHours,
    pickupAtIso: timing.pickupAt,
  });

  const result = await prisma.$transaction(async (tx) => {
    const requirementUpdate = await tx.loadRequirement.updateMany({
      where: {
        id: requirementId,
        status: requirement.status,
      },
      data: {
        status: nextStatus,
        version: { increment: 1 },
      },
    });

    if (requirementUpdate.count === 0) {
      throw new AppError("Could not start auction for this requirement.", {
        statusCode: 409,
        code: "START_AUCTION_CONFLICT",
        expose: true,
      });
    }

    const auction = await tx.auction.create({
      data: {
        loadRequirementId: requirementId,
        status: "LIVE",
        auctionStartedAt: startedAt,
        scheduledCloseAt,
      },
    });

    return auction;
  });

  const auto = await placeAutomatedOpeningBid(result.id);

  if (scheduledCloseAt.getTime() <= Date.now()) {
    await closeAuction(result.id);
    return {
      auctionId: result.id,
      loadRequirementId: requirementId,
      requirementStatus: "AUCTION_CLOSED",
      auctionStatus: "CLOSED",
      scheduledCloseAt: scheduledCloseAt.toISOString(),
      openingBidPlaced: auto.placed,
      ...(auto.placed ? {} : { openingBidNote: openingBidSkipNote(auto.reason) }),
    };
  }

  return withOpeningBidFields(auto, {
    auctionId: result.id,
    loadRequirementId: requirementId,
    requirementStatus: "AUCTION_LIVE",
    auctionStatus: "LIVE",
    scheduledCloseAt: scheduledCloseAt.toISOString(),
  });
}

export type CloseAuctionResult = {
  auctionId: string;
  loadRequirementId: string | null;
  auctionStatus: "CLOSED";
  requirementStatus: "AUCTION_CLOSED";
};

export async function closeAuction(auctionId: string): Promise<CloseAuctionResult> {
  const normalizedAuctionId = auctionId.trim();

  const auction = await prisma.auction.findUnique({
    where: { id: normalizedAuctionId },
    include: { loadRequirement: true },
  });

  if (!auction) {
    throw new AppError(
      "Auction not found in the database. Ensure the correct auction ID was passed.",
      {
        statusCode: 404,
        code: "NOT_FOUND",
        expose: true,
      },
    );
  }

  if (auction.status === "CLOSED") {
    if (auction.loadRequirement?.status !== "AUCTION_CLOSED") {
      throw new AppError("Auction is closed but requirement status is inconsistent.", {
        statusCode: 409,
        code: "STATE_INCONSISTENT",
        expose: true,
      });
    }
    return {
      auctionId: auction.id,
      loadRequirementId: auction.loadRequirementId,
      auctionStatus: "CLOSED",
      requirementStatus: "AUCTION_CLOSED",
    };
  }

  if (auction.status !== "LIVE") {
    throw new AppError("Only live auctions can be closed.", {
      statusCode: 409,
      code: "AUCTION_NOT_CLOSABLE",
      expose: true,
    });
  }

  if (!auction.loadRequirementId || !auction.loadRequirement) {
    throw new AppError("Auction is not linked to a load requirement.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_LINKED",
      expose: true,
    });
  }

  const requirement = auction.loadRequirement;
  // Closing does not depend on bid count; zero-bid auctions still move to CLOSED / AUCTION_CLOSED.
  const nextRequirementStatus = nextStatusForAction(
    requirement.status,
    "close_auction",
  );
  const nextAuctionStatus = nextAuctionStatusForAction(auction.status, "close");

  await prisma.$transaction(async (tx) => {
    const auctionUpdate = await tx.auction.updateMany({
      where: { id: normalizedAuctionId, status: "LIVE" },
      data: { status: nextAuctionStatus },
    });

    if (auctionUpdate.count === 0) {
      throw new AppError("Could not close this auction.", {
        statusCode: 409,
        code: "CLOSE_AUCTION_CONFLICT",
        expose: true,
      });
    }

    const requirementUpdate = await tx.loadRequirement.updateMany({
      where: {
        id: requirement.id,
        status: requirement.status,
      },
      data: {
        status: nextRequirementStatus,
        version: { increment: 1 },
      },
    });

    if (requirementUpdate.count === 0) {
      throw new AppError("Could not update requirement status for auction close.", {
        statusCode: 409,
        code: "REQUIREMENT_STATUS_CONFLICT",
        expose: true,
      });
    }
  });

  publishAuctionClosed(normalizedAuctionId);

  return {
    auctionId: normalizedAuctionId,
    loadRequirementId: auction.loadRequirementId,
    auctionStatus: "CLOSED",
    requirementStatus: "AUCTION_CLOSED",
  };
}

export type CurateQuotesResult = {
  auctionId: string;
  loadRequirementId: string;
  requirementStatus: "CURATED";
  quoteIds: string[];
};

export async function curateQuotes(
  auctionId: string,
  quotes: CurateQuoteInput[],
): Promise<CurateQuotesResult> {
  if (quotes.length === 0 || quotes.length > 5) {
    throw new AppError("Between 1 and 5 curated quotes are required.", {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  const auction = await prisma.auction.findUnique({
    where: { id: auctionId },
    include: { loadRequirement: true, curatedQuotes: true },
  });

  if (!auction) {
    throw new AppError("Auction not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (auction.status !== "CLOSED") {
    throw new AppError("Quotes can only be curated after the auction is closed.", {
      statusCode: 409,
      code: "AUCTION_NOT_CLOSED",
      expose: true,
    });
  }

  if (!auction.loadRequirementId || !auction.loadRequirement) {
    throw new AppError("Auction is not linked to a load requirement.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_LINKED",
      expose: true,
    });
  }

  const requirement = auction.loadRequirement;

  if (requirement.status === "CURATED" && auction.curatedQuotes.length > 0) {
    throw new AppError("This requirement has already been curated.", {
      statusCode: 409,
      code: "ALREADY_CURATED",
      expose: true,
    });
  }

  if (requirement.status !== "AUCTION_CLOSED") {
    throw new AppError(
      "Requirement must be in auction closed status before curation.",
      {
        statusCode: 409,
        code: "REQUIREMENT_NOT_CURATABLE",
        expose: true,
      },
    );
  }

  const vendorIds = quotes.map((q) => q.vendorCompanyId);
  const vendors = await prisma.company.findMany({
    where: { id: { in: vendorIds } },
    select: { id: true },
  });
  if (vendors.length !== vendorIds.length) {
    throw new AppError("One or more vendor companies were not found.", {
      statusCode: 400,
      code: "INVALID_VENDOR",
      expose: true,
    });
  }

  for (const vendorId of vendorIds) {
    assertVendorEligibleForClientCuration(vendorId);
  }

  const nextStatus = nextStatusForAction(requirement.status, "finalize_curation");

  const parsedQuotes = quotes.map((quote) => ({
    vendorCompanyId: quote.vendorCompanyId,
    vendorPrice: parseMoneyAmount(quote.vendorPrice),
    clientPrice: parseMoneyAmount(quote.clientPrice),
  }));

  const created = await prisma.$transaction(async (tx) => {
    await tx.curatedQuote.deleteMany({ where: { auctionId } });

    const rows = await Promise.all(
      parsedQuotes.map((quote) =>
        tx.curatedQuote.create({
          data: {
            auctionId,
            vendorCompanyId: quote.vendorCompanyId,
            vendorPrice: quote.vendorPrice,
            clientPrice: quote.clientPrice,
          },
        }),
      ),
    );

    const requirementUpdate = await tx.loadRequirement.updateMany({
      where: {
        id: requirement.id,
        status: "AUCTION_CLOSED",
      },
      data: {
        status: nextStatus,
        version: { increment: 1 },
      },
    });

    if (requirementUpdate.count === 0) {
      throw new AppError("Could not finalize curation for this requirement.", {
        statusCode: 409,
        code: "CURATION_CONFLICT",
        expose: true,
      });
    }

    return rows;
  });

  await logAuditEvent({
    entityType: "Auction",
    entityId: auctionId,
    action: "QUOTES_CURATED",
    metadata: {
      loadRequirementId: requirement.id,
      quoteCount: created.length,
    },
  });

  return {
    auctionId,
    loadRequirementId: requirement.id,
    requirementStatus: "CURATED",
    quoteIds: created.map((row) => row.id),
  };
}

export type HandoffToTmsResult = {
  requirementId: string;
  status: "INDENT_CREATED";
  idempotencyKey: string;
  indentId: string;
  indentNumber?: string | null;
  tripId?: string | null;
  tripNumber?: string | null;
};

function buildCuratedHandoffIdempotencyKey(
  requirementId: string,
  quoteId: string,
): string {
  return `curated-handoff:${requirementId}:${quoteId}`;
}

export async function handoffToTMS(
  requirementId: string,
): Promise<HandoffToTmsResult> {
  if (!getTmsIntegrationConfig()) {
    throw new AppError("TMS integration is not configured.", {
      statusCode: 503,
      code: "TMS_NOT_CONFIGURED",
      expose: true,
    });
  }

  const requirement = await prisma.loadRequirement.findUnique({
    where: { id: requirementId },
    include: {
      auction: {
        include: {
          curatedQuotes: {
            where: { isSelected: true },
          },
        },
      },
    },
  });

  if (!requirement) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (requirement.status === "INDENT_CREATED") {
    throw new AppError("Indent has already been created for this requirement.", {
      statusCode: 409,
      code: "INDENT_ALREADY_CREATED",
      expose: true,
    });
  }

  if (requirement.status !== "AWARDED") {
    throw new AppError("Requirement must be awarded before TMS handoff.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_AWARDED",
      expose: true,
    });
  }

  if (!requirement.auction) {
    throw new AppError("No auction is linked to this requirement.", {
      statusCode: 409,
      code: "AUCTION_NOT_FOUND",
      expose: true,
    });
  }

  const selectedQuote = requirement.auction.curatedQuotes[0];
  if (!selectedQuote) {
    throw new AppError("No selected curated quote found for handoff.", {
      statusCode: 409,
      code: "SELECTED_QUOTE_NOT_FOUND",
      expose: true,
    });
  }

  const [clientCompany, vendorCompany] = await Promise.all([
    prisma.company.findUniqueOrThrow({
      where: { id: requirement.clientCompanyId },
      select: {
        id: true,
        tmsClientId: true,
        legalName: true,
        gstin: true,
        contactPhone: true,
      },
    }),
    prisma.company.findUniqueOrThrow({
      where: { id: selectedQuote.vendorCompanyId },
      select: {
        id: true,
        tmsVendorId: true,
        legalName: true,
        gstin: true,
        contactPhone: true,
      },
    }),
  ]);

  const idempotencyKey = buildCuratedHandoffIdempotencyKey(
    requirement.id,
    selectedQuote.id,
  );

  const handoffBody = buildCuratedAwardHandoffBody({
    requirement,
    quote: selectedQuote,
    auctionId: requirement.auction.id,
    idempotencyKey,
    clientCompany,
    vendorCompany,
  });

  const validatedBody = awardHandoffBodySchema.parse(handoffBody);
  const tmsResult = await postAwardHandoff(validatedBody);

  if (!tmsResult.ok) {
    const statusCode =
      tmsResult.error.status >= 400 && tmsResult.error.status < 500
        ? tmsResult.error.status
        : 502;
    throw new AppError(tmsResult.error.message, {
      statusCode,
      code: tmsResult.error.code ?? "TMS_HANDOFF_FAILED",
      expose: true,
    });
  }

  const nextStatus = nextStatusForAction(requirement.status, "create_indent");

  const updated = await prisma.loadRequirement.updateMany({
    where: {
      id: requirement.id,
      status: "AWARDED",
    },
    data: {
      status: nextStatus,
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    throw new AppError("Could not mark requirement as indent created.", {
      statusCode: 409,
      code: "INDENT_STATUS_CONFLICT",
      expose: true,
    });
  }

  await logAuditEvent({
    entityType: "LoadRequirement",
    entityId: requirement.id,
    action: "TMS_INDENT_CREATED",
    metadata: {
      idempotencyKey,
      indentId: tmsResult.data.indentId,
      indentNumber: tmsResult.data.indentNumber,
      curatedQuoteId: selectedQuote.id,
    },
  });

  return {
    requirementId: requirement.id,
    status: "INDENT_CREATED",
    idempotencyKey,
    indentId: tmsResult.data.indentId,
    indentNumber: tmsResult.data.indentNumber,
    tripId: tmsResult.data.tripId,
    tripNumber: tmsResult.data.tripNumber,
  };
}

const ADMIN_ACTIVE_REQUIREMENT_STATUSES = [
  "PUBLISHED",
  "AUCTION_LIVE",
  "AUCTION_CLOSED",
  "CURATED",
  "AWARDED",
  "INDENT_CREATED",
] as const;

export type AdminActiveRequirementListItem = {
  id: string;
  status: (typeof ADMIN_ACTIVE_REQUIREMENT_STATUSES)[number];
  title: string;
  routeSummary: string;
  clientName: string;
  origin: string;
  destination: string;
  material: string;
  quantityDisplay: string;
  vehicleType: string;
  publishedAt: string | null;
  updatedAt: string;
  clientCompany: {
    id: string;
    legalName: string;
    tradeName: string | null;
  };
  auction: {
    id: string;
    status: string;
    currentLowestPrice: string | null;
    version: number;
    auctionStartedAt: string | null;
    scheduledCloseAt: string | null;
  } | null;
};

/** Full requirement payload for TMS admin review before / during auction desk. */
export type AdminRequirementDetail = Omit<
  AdminActiveRequirementListItem,
  "destination"
> & {
  pickup: RequirementLocation;
  destination: RequirementLocation;
  timing: { pickupAt: string; deliveryBy?: string; bidDurationHours: number };
  materialDescription: string;
  vehicleRequirements: string;
  additionalInstructions: string | null;
  singleTruck: boolean;
  clientContact: {
    contactEmail: string | null;
    contactPhone: string | null;
    gstin: string | null;
    city: string | null;
    state: string | null;
    registeredAddress: string | null;
    tmsClientId: string | null;
  };
  clientBudgetInr: string | null;
  pricingSnapshot: {
    markupRate: string;
    currencyCode: string;
    snapshotAt: string;
  } | null;
  tmsHandoff: {
    status: "NOT_APPLICABLE" | "PENDING" | "SUCCEEDED" | "FAILED";
    indentNumber: string | null;
    indentId: string | null;
    lastError: string | null;
  };
};

function resolveClientDisplayName(company: {
  legalName: string;
  tradeName: string | null;
}): string {
  const legal = company.legalName?.trim();
  if (legal) return legal;
  const trade = company.tradeName?.trim();
  return trade || "—";
}

function resolveRouteEndpoints(row: {
  originSummary: string;
  destinationSummary: string;
  routeDetails: unknown;
}): { origin: string; destination: string } {
  const routeDetails = row.routeDetails as RouteDetailsJson | null;
  const origin =
    row.originSummary?.trim() ||
    (routeDetails?.pickup ? formatLocationSummary(routeDetails.pickup) : "");
  const destination =
    row.destinationSummary?.trim() ||
    (routeDetails?.destination
      ? formatLocationSummary(routeDetails.destination)
      : "");
  return { origin, destination };
}

export type CurationCandidateSort = "lowest_bid" | "latest_bid" | "name_asc";

export type AuctionCurationCandidate = {
  vendorCompanyId: string;
  vendorName: string;
  legalName: string;
  tradeName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  city: string | null;
  state: string | null;
  vendorPrice: number;
  rank: number;
  suggested: boolean;
  bidId: string;
  lastBidAt: string;
};

export async function listAuctionCurationCandidates(
  auctionId: string,
  input: { q?: string; sort?: CurationCandidateSort } = {},
): Promise<{
  auctionId: string;
  auctionStatus: string;
  requirementStatus: string | null;
  houseVendorCompanyId: string | null;
  candidates: AuctionCurationCandidate[];
}> {
  const normalizedId = auctionId.trim();
  const auction = await prisma.auction.findUnique({
    where: { id: normalizedId },
    include: { loadRequirement: true },
  });

  if (!auction) {
    throw new AppError("Auction not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const bids = await prisma.bid.findMany({
    where: { auctionId: normalizedId, status: "ACTIVE" },
    include: {
      vendorCompany: {
        select: {
          id: true,
          legalName: true,
          tradeName: true,
          contactPhone: true,
          contactEmail: true,
          city: true,
          state: true,
        },
      },
    },
  });

  const query = input.q?.trim().toLowerCase() ?? "";
  const sort = input.sort ?? "lowest_bid";

  let rows = bids
    .filter((bid) => !isHouseVendorCompany(bid.vendorCompanyId))
    .map((bid) => {
      const vendorName =
        bid.vendorCompany.tradeName?.trim() ||
        bid.vendorCompany.legalName.trim();
      return {
        bid,
        vendorName,
        vendorPrice: new Decimal(bid.bidAmount.toString()).toNumber(),
      };
    });

  if (query) {
    rows = rows.filter((row) => {
      const haystack = [
        row.vendorName,
        row.bid.vendorCompany.legalName,
        row.bid.vendorCompany.city,
        row.bid.vendorCompany.state,
        row.bid.vendorCompany.contactPhone,
        row.bid.vendorCompany.contactEmail,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  rows.sort((a, b) => {
    if (sort === "name_asc") {
      return a.vendorName.localeCompare(b.vendorName);
    }
    if (sort === "latest_bid") {
      return b.bid.updatedAt.getTime() - a.bid.updatedAt.getTime();
    }
    const priceDiff = a.vendorPrice - b.vendorPrice;
    if (priceDiff !== 0) return priceDiff;
    return a.bid.updatedAt.getTime() - b.bid.updatedAt.getTime();
  });

  const lowestSorted = [...rows].sort((a, b) => {
    const priceDiff = a.vendorPrice - b.vendorPrice;
    if (priceDiff !== 0) return priceDiff;
    return a.bid.updatedAt.getTime() - b.bid.updatedAt.getTime();
  });
  const suggestedIds = new Set(
    lowestSorted.slice(0, 5).map((row) => row.bid.vendorCompanyId),
  );

  const candidates: AuctionCurationCandidate[] = rows.map((row, index) => ({
    vendorCompanyId: row.bid.vendorCompanyId,
    vendorName: row.vendorName,
    legalName: row.bid.vendorCompany.legalName,
    tradeName: row.bid.vendorCompany.tradeName,
    contactPhone: row.bid.vendorCompany.contactPhone,
    contactEmail: row.bid.vendorCompany.contactEmail,
    city: row.bid.vendorCompany.city,
    state: row.bid.vendorCompany.state,
    vendorPrice: row.vendorPrice,
    rank: index + 1,
    suggested: suggestedIds.has(row.bid.vendorCompanyId),
    bidId: row.bid.id,
    lastBidAt: row.bid.updatedAt.toISOString(),
  }));

  return {
    auctionId: auction.id,
    auctionStatus: auction.status,
    requirementStatus: auction.loadRequirement?.status ?? null,
    houseVendorCompanyId: getHouseVendorCompanyId(),
    candidates,
  };
}

const adminRequirementListInclude = {
  clientCompany: {
    select: { id: true, legalName: true, tradeName: true },
  },
  auction: {
    select: {
      id: true,
      status: true,
      currentLowestPrice: true,
      version: true,
      auctionStartedAt: true,
      scheduledCloseAt: true,
    },
  },
} as const;

const adminRequirementDetailInclude = {
  clientCompany: {
    select: {
      id: true,
      legalName: true,
      tradeName: true,
      contactEmail: true,
      contactPhone: true,
      gstin: true,
      city: true,
      state: true,
      registeredAddress: true,
      tmsClientId: true,
    },
  },
  auction: {
    select: {
      id: true,
      status: true,
      currentLowestPrice: true,
      version: true,
      auctionStartedAt: true,
      scheduledCloseAt: true,
    },
  },
  pricingSnapshot: {
    select: {
      markupRate: true,
      currencyCode: true,
      snapshotAt: true,
    },
  },
} as const;

type AdminRequirementListRow = {
  id: string;
  status: string;
  title: string;
  originSummary: string;
  destinationSummary: string;
  routeDetails: unknown;
  materialDescription: string;
  quantity: { toString(): string };
  quantityUnit: string;
  vehicleType: string;
  publishedAt: Date | null;
  updatedAt: Date;
  clientCompany: {
    id: string;
    legalName: string;
    tradeName: string | null;
  };
  auction: {
    id: string;
    status: string;
    currentLowestPrice: Decimal | null;
    version: number;
    auctionStartedAt: Date | null;
    scheduledCloseAt: Date | null;
  } | null;
};

function toAdminActiveRequirementListItem(
  row: AdminRequirementListRow,
): AdminActiveRequirementListItem {
  const { origin, destination } = resolveRouteEndpoints(row);
  const routeSummary =
    origin && destination
      ? `${origin} → ${destination}`
      : `${row.originSummary} → ${row.destinationSummary}`;
  const quantity = new Decimal(row.quantity.toString());

  return {
    id: row.id,
    status: row.status as AdminActiveRequirementListItem["status"],
    title: row.title,
    routeSummary,
    clientName: resolveClientDisplayName(row.clientCompany),
    origin,
    destination,
    material: row.materialDescription,
    quantityDisplay: `${quantity.toString()} ${row.quantityUnit}`,
    vehicleType: row.vehicleType,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
    clientCompany: row.clientCompany,
    auction: row.auction
      ? {
          id: row.auction.id,
          status: row.auction.status,
          currentLowestPrice: row.auction.currentLowestPrice
            ? new Decimal(row.auction.currentLowestPrice.toString()).toFixed(2)
            : null,
          version: row.auction.version,
          auctionStartedAt: row.auction.auctionStartedAt?.toISOString() ?? null,
          scheduledCloseAt: row.auction.scheduledCloseAt?.toISOString() ?? null,
        }
      : null,
  };
}

type AdminRequirementDetailRow = AdminRequirementListRow & {
  materialDescription: string;
  vehicleRequirements: string;
  additionalInstructions: string | null;
  singleTruck: boolean;
  clientBudgetAmount: Decimal | null;
  routeDetails: unknown;
  timing: unknown;
  clientCompany: {
    id: string;
    legalName: string;
    tradeName: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    gstin: string | null;
    city: string | null;
    state: string | null;
    registeredAddress: string | null;
    tmsClientId: string | null;
  };
  pricingSnapshot: {
    markupRate: Decimal;
    currencyCode: string;
    snapshotAt: Date;
  } | null;
};

async function resolveAdminTmsHandoffSummary(
  requirementId: string,
  status: string,
): Promise<AdminRequirementDetail["tmsHandoff"]> {
  if (status === "INDENT_CREATED") {
    const audit = await prisma.auditEvent.findFirst({
      where: {
        entityType: "LoadRequirement",
        entityId: requirementId,
        action: "TMS_INDENT_CREATED",
      },
      orderBy: { createdAt: "desc" },
    });
    const meta = (audit?.metadata ?? {}) as Record<string, unknown>;
    return {
      status: "SUCCEEDED",
      indentNumber:
        typeof meta.indentNumber === "string" ? meta.indentNumber : null,
      indentId: typeof meta.indentId === "string" ? meta.indentId : null,
      lastError: null,
    };
  }

  if (status !== "AWARDED") {
    return {
      status: "NOT_APPLICABLE",
      indentNumber: null,
      indentId: null,
      lastError: null,
    };
  }

  const pending = await prisma.outboxEvent.findFirst({
    where: {
      aggregateId: requirementId,
      eventType: "TMS_CURATED_AWARD_HANDOFF_REQUESTED",
      status: { in: ["PENDING", "PROCESSING"] },
    },
    orderBy: { createdAt: "desc" },
  });
  if (pending) {
    return {
      status: "PENDING",
      indentNumber: null,
      indentId: null,
      lastError: pending.lastError,
    };
  }

  const failed = await prisma.outboxEvent.findFirst({
    where: {
      aggregateId: requirementId,
      eventType: "TMS_CURATED_AWARD_HANDOFF_REQUESTED",
      status: "FAILED",
    },
    orderBy: { createdAt: "desc" },
  });
  if (failed) {
    return {
      status: "FAILED",
      indentNumber: null,
      indentId: null,
      lastError: failed.lastError,
    };
  }

  return {
    status: "PENDING",
    indentNumber: null,
    indentId: null,
    lastError: null,
  };
}

function toAdminRequirementDetail(row: AdminRequirementDetailRow): AdminRequirementDetail {
  const base = toAdminActiveRequirementListItem(row);
  const route = parseRouteDetails(
    row.routeDetails as Parameters<typeof parseRouteDetails>[0],
  );
  const timing = parseTiming(row.timing as Parameters<typeof parseTiming>[0]);
  const budget = row.clientBudgetAmount
    ? new Decimal(row.clientBudgetAmount.toString()).toFixed(2)
    : null;

  return {
    ...base,
    pickup: route.pickup,
    destination: route.destination,
    timing,
    materialDescription: row.materialDescription,
    vehicleRequirements: row.vehicleRequirements,
    additionalInstructions: row.additionalInstructions,
    singleTruck: row.singleTruck,
    clientContact: {
      contactEmail: row.clientCompany.contactEmail,
      contactPhone: row.clientCompany.contactPhone,
      gstin: row.clientCompany.gstin,
      city: row.clientCompany.city,
      state: row.clientCompany.state,
      registeredAddress: row.clientCompany.registeredAddress,
      tmsClientId: row.clientCompany.tmsClientId,
    },
    clientBudgetInr: budget,
    pricingSnapshot: row.pricingSnapshot
      ? {
          markupRate: new Decimal(row.pricingSnapshot.markupRate.toString()).toFixed(6),
          currencyCode: row.pricingSnapshot.currencyCode,
          snapshotAt: row.pricingSnapshot.snapshotAt.toISOString(),
        }
      : null,
    tmsHandoff: {
      status: "NOT_APPLICABLE",
      indentNumber: null,
      indentId: null,
      lastError: null,
    },
  };
}

export async function getAdminRequirementById(
  requirementId: string,
): Promise<{ requirement: AdminRequirementDetail }> {
  await closeDueAuctions({ limit: 20 });
  const normalizedId = requirementId.trim();
  const row = await prisma.loadRequirement.findUnique({
    where: { id: normalizedId },
    include: adminRequirementDetailInclude,
  });

  if (!row) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const allowed = ADMIN_ACTIVE_REQUIREMENT_STATUSES as readonly string[];
  if (!allowed.includes(row.status)) {
    throw new AppError(
      "This requirement is not on the TMS live auction desk.",
      {
        statusCode: 404,
        code: "NOT_FOUND",
        expose: true,
      },
    );
  }

  const requirement = toAdminRequirementDetail(row as AdminRequirementDetailRow);
  const tmsHandoff = await resolveAdminTmsHandoffSummary(row.id, row.status);
  return { requirement: { ...requirement, tmsHandoff } };
}

export async function enqueueCuratedAwardHandoff(
  requirementId: string,
): Promise<{ handoffStatus: "SUCCEEDED" | "PENDING"; indentNumber?: string | null; handoffError?: string | null }> {
  try {
    const result = await handoffToTMS(requirementId);
    return {
      handoffStatus: "SUCCEEDED",
      indentNumber: result.indentNumber ?? null,
    };
  } catch (error) {
    const message =
      error instanceof AppError && error.expose
        ? error.message
        : error instanceof Error
          ? error.message
          : "TMS handoff failed";

    const existing = await prisma.outboxEvent.findFirst({
      where: {
        aggregateId: requirementId,
        eventType: "TMS_CURATED_AWARD_HANDOFF_REQUESTED",
        status: { in: ["PENDING", "PROCESSING"] },
      },
    });

    if (!existing) {
      await prisma.outboxEvent.create({
        data: {
          aggregateType: "LoadRequirement",
          aggregateId: requirementId,
          eventType: "TMS_CURATED_AWARD_HANDOFF_REQUESTED",
          payload: { requirementId },
          status: "PENDING",
        },
      });
    }

    const { processOutboxBatch } = await import("@/lib/integration/outbox-processor");
    await processOutboxBatch();

    const refreshed = await prisma.loadRequirement.findUnique({
      where: { id: requirementId },
      select: { status: true },
    });
    if (refreshed?.status === "INDENT_CREATED") {
      const audit = await prisma.auditEvent.findFirst({
        where: {
          entityType: "LoadRequirement",
          entityId: requirementId,
          action: "TMS_INDENT_CREATED",
        },
        orderBy: { createdAt: "desc" },
      });
      const meta = (audit?.metadata ?? {}) as Record<string, unknown>;
      return {
        handoffStatus: "SUCCEEDED",
        indentNumber:
          typeof meta.indentNumber === "string" ? meta.indentNumber : null,
      };
    }

    return {
      handoffStatus: "PENDING",
      handoffError: message,
    };
  }
}

export async function listActiveAdminRequirements(): Promise<{
  requirements: AdminActiveRequirementListItem[];
}> {
  await closeDueAuctions({ limit: 50 });
  const rows = await prisma.loadRequirement.findMany({
    where: {
      status: { in: [...ADMIN_ACTIVE_REQUIREMENT_STATUSES] },
    },
    include: adminRequirementListInclude,
    orderBy: { updatedAt: "desc" },
  });

  return {
    requirements: rows.map((row) => toAdminActiveRequirementListItem(row)),
  };
}
