import type { AuctionStatus } from "@prisma/client";
import Decimal from "decimal.js";

import { tryCloseAuctionIfDue } from "@/lib/auction/close-due-auctions";
import type { AuctionBidBroadcastPayload } from "@/lib/auction/events";
import { isHouseVendorCompany } from "@/lib/auction/house-vendor";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

function bidAmountAsNumber(value: Decimal | { toString(): string }): number {
  return new Decimal(value.toString()).toNumber();
}

function resolveVendorDisplayName(company: {
  legalName: string;
  tradeName: string | null;
}): string {
  const trade = company.tradeName?.trim();
  if (trade) return trade;
  const legal = company.legalName?.trim();
  return legal || "Vendor";
}

export type AuctionBidEventRow = AuctionBidBroadcastPayload & {
  eventId: string;
  occurredAt: string;
  bidId: string;
};

export type AdminAuctionBidRow = AuctionBidBroadcastPayload & {
  vendorCompanyId: string;
  tradeName: string | null;
  legalName: string;
  contactPhone: string | null;
  contactEmail: string | null;
  city: string | null;
  state: string | null;
  rank: number;
};

export type AdminAuctionBidHistoryResult = {
  auctionId: string;
  auctionStatus: AuctionStatus;
  currentLowestPrice: number | null;
  bidCount: number;
  /** Unique vendors who placed at least one bid event in this auction. */
  participantCount: number;
  loadRequirementId: string | null;
  clientCompany: {
    id: string;
    legalName: string;
    tradeName: string | null;
  } | null;
  bids: AdminAuctionBidRow[];
  eventCount: number;
  requirementStatus: string | null;
  requirementTitle: string | null;
  routeSummary: string | null;
  recentEvents: Array<
    AuctionBidEventRow & {
      vendorCompanyId: string;
      vendorName: string;
    }
  >;
};

const VENDOR_EVENT_LIMIT = 50;
const ADMIN_EVENT_LIMIT = 500;

async function loadRecentAuctionBidEvents(
  auctionId: string,
  limit: number,
) {
  return prisma.auctionBidEvent.findMany({
    where: { auctionId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      vendorCompany: {
        select: { id: true, legalName: true, tradeName: true },
      },
      bid: { select: { createdAt: true } },
    },
  });
}

export async function listAdminAuctionBids(
  auctionId: string,
  options: { afterEventId?: string | null } = {},
): Promise<AdminAuctionBidHistoryResult> {
  const normalizedId = auctionId.trim();
  await tryCloseAuctionIfDue(normalizedId);
  const afterEventId = options.afterEventId?.trim() || null;
  const auction = await prisma.auction.findUnique({
    where: { id: normalizedId },
    include: {
      loadRequirement: {
        include: {
          clientCompany: {
            select: { id: true, legalName: true, tradeName: true },
          },
        },
      },
    },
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

  let eventCursorCreatedAt: Date | null = null;
  if (afterEventId) {
    const cursor = await prisma.auctionBidEvent.findFirst({
      where: { id: afterEventId, auctionId: normalizedId },
      select: { createdAt: true },
    });
    eventCursorCreatedAt = cursor?.createdAt ?? null;
  }

  const [bids, events, eventCount, participantGroups] = await Promise.all([
    prisma.bid.findMany({
      where: { auctionId: normalizedId },
      orderBy: [{ bidAmount: "asc" }, { createdAt: "asc" }],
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
    }),
    eventCursorCreatedAt
      ? prisma.auctionBidEvent.findMany({
          where: {
            auctionId: normalizedId,
            createdAt: { gt: eventCursorCreatedAt },
          },
          orderBy: { createdAt: "desc" },
          take: ADMIN_EVENT_LIMIT,
          include: {
            vendorCompany: {
              select: { id: true, legalName: true, tradeName: true },
            },
            bid: { select: { createdAt: true } },
          },
        })
      : loadRecentAuctionBidEvents(normalizedId, ADMIN_EVENT_LIMIT),
    prisma.auctionBidEvent.count({ where: { auctionId: normalizedId } }),
    prisma.auctionBidEvent.groupBy({
      by: ["vendorCompanyId"],
      where: { auctionId: normalizedId },
    }),
  ]);

  const requirement = auction.loadRequirement;
  const routeSummary =
    requirement?.originSummary && requirement?.destinationSummary
      ? `${requirement.originSummary} → ${requirement.destinationSummary}`
      : null;

  const currentLowest = auction.currentLowestPrice
    ? bidAmountAsNumber(auction.currentLowestPrice)
    : bids.length > 0
      ? bidAmountAsNumber(bids[0].bidAmount)
      : null;

  return {
    auctionId: auction.id,
    auctionStatus: auction.status,
    currentLowestPrice: currentLowest,
    bidCount: bids.length,
    participantCount: participantGroups.length,
    eventCount,
    loadRequirementId: auction.loadRequirementId,
    requirementStatus: requirement?.status ?? null,
    requirementTitle: requirement?.title ?? null,
    routeSummary,
    clientCompany: requirement?.clientCompany ?? null,
    bids: bids.map((bid, index) => ({
      id: bid.id,
      bidAmount: bidAmountAsNumber(bid.bidAmount),
      vendorName: resolveVendorDisplayName(bid.vendorCompany),
      createdAt: bid.createdAt.toISOString(),
      vendorCompanyId: bid.vendorCompany.id,
      tradeName: bid.vendorCompany.tradeName,
      legalName: bid.vendorCompany.legalName,
      contactPhone: bid.vendorCompany.contactPhone,
      contactEmail: bid.vendorCompany.contactEmail,
      city: bid.vendorCompany.city,
      state: bid.vendorCompany.state,
      rank: index + 1,
    })),
    recentEvents: events.map((event) => ({
      eventId: event.id,
      id: event.bidId,
      bidId: event.bidId,
      bidAmount: bidAmountAsNumber(event.bidAmount),
      vendorName: resolveVendorDisplayName(event.vendorCompany),
      vendorCompanyId: event.vendorCompany.id,
      createdAt: event.bid.createdAt.toISOString(),
      occurredAt: event.createdAt.toISOString(),
    })),
  };
}

export type VendorAuctionBidHistoryResult = {
  auctionId: string;
  auctionStatus: AuctionStatus;
  currentLowestPrice: number | null;
  bids: Array<
    AuctionBidBroadcastPayload & {
      vendorName: "You" | "Competitor";
    }
  >;
  recentEvents: Array<
    AuctionBidEventRow & {
      vendorName: "You" | "Competitor";
    }
  >;
};

export async function listVendorAuctionBids(input: {
  userId: string;
  auctionId: string;
  vendorCompanyId: string;
}): Promise<VendorAuctionBidHistoryResult> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const normalizedId = input.auctionId.trim();
  await tryCloseAuctionIfDue(normalizedId);
  const auction = await prisma.auction.findUnique({
    where: { id: normalizedId },
    select: { id: true, currentLowestPrice: true, status: true },
  });

  if (!auction) {
    throw new AppError("Auction not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const [bids, events] = await Promise.all([
    prisma.bid.findMany({
      where: { auctionId: normalizedId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        bidAmount: true,
        vendorCompanyId: true,
        createdAt: true,
      },
    }),
    loadRecentAuctionBidEvents(normalizedId, VENDOR_EVENT_LIMIT),
  ]);

  const lowestFromBids =
    bids.length > 0
      ? bids.reduce((min, row) => {
          const value = bidAmountAsNumber(row.bidAmount);
          return value < min ? value : min;
        }, bidAmountAsNumber(bids[0].bidAmount))
      : null;

  const maskVendor = (vendorCompanyId: string): "You" | "Competitor" =>
    vendorCompanyId === input.vendorCompanyId ? "You" : "Competitor";

  return {
    auctionId: auction.id,
    auctionStatus: auction.status,
    currentLowestPrice: auction.currentLowestPrice
      ? bidAmountAsNumber(auction.currentLowestPrice)
      : lowestFromBids,
    bids: bids.map((bid) => ({
      id: bid.id,
      bidAmount: bidAmountAsNumber(bid.bidAmount),
      vendorName: maskVendor(bid.vendorCompanyId),
      createdAt: bid.createdAt.toISOString(),
    })),
    recentEvents: events.map((event) => ({
      eventId: event.id,
      id: event.bidId,
      bidId: event.bidId,
      bidAmount: bidAmountAsNumber(event.bidAmount),
      vendorName: maskVendor(event.vendorCompanyId),
      createdAt: event.bid.createdAt.toISOString(),
      occurredAt: event.createdAt.toISOString(),
    })),
  };
}

export type VendorAuctionStandingResult = {
  auctionId: string;
  auctionStatus: AuctionStatus;
  currentLowestPrice: number | null;
  vendorsUnlocked: boolean;
  scheduledCloseAt: string | null;
  l1: { level: 1; amountInr: number } | null;
  yourStanding: { level: number; amountInr: number } | null;
};

export async function listVendorAuctionStanding(input: {
  userId: string;
  auctionId: string;
  vendorCompanyId: string;
}): Promise<VendorAuctionStandingResult> {
  const { tryCloseAuctionIfDue } = await import("@/lib/auction/close-due-auctions");
  await tryCloseAuctionIfDue(input.auctionId.trim());

  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const normalizedId = input.auctionId.trim();
  await tryCloseAuctionIfDue(normalizedId);
  const auction = await prisma.auction.findUnique({
    where: { id: normalizedId },
    select: {
      id: true,
      currentLowestPrice: true,
      status: true,
      vendorsUnlockedAt: true,
      scheduledCloseAt: true,
    },
  });

  if (!auction) {
    throw new AppError("Auction not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const vendorsUnlocked = auction.vendorsUnlockedAt != null;
  if (!vendorsUnlocked && !isHouseVendorCompany(input.vendorCompanyId)) {
    throw new AppError("Auction not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const activeBids = await prisma.bid.findMany({
    where: { auctionId: normalizedId, status: "ACTIVE" },
    orderBy: [{ bidAmount: "asc" }, { updatedAt: "asc" }],
    select: {
      id: true,
      bidAmount: true,
      vendorCompanyId: true,
    },
  });

  let yourStanding: { level: number; amountInr: number } | null = null;
  let l1: { level: 1; amountInr: number } | null = null;

  activeBids.forEach((bid, index) => {
    const level = index + 1;
    const amountInr = bidAmountAsNumber(bid.bidAmount);
    if (level === 1) {
      l1 = { level: 1, amountInr };
    }
    if (bid.vendorCompanyId === input.vendorCompanyId) {
      yourStanding = { level, amountInr };
    }
  });

  const lowestFromBids =
    activeBids.length > 0 ? bidAmountAsNumber(activeBids[0].bidAmount) : null;

  return {
    auctionId: auction.id,
    auctionStatus: auction.status,
    currentLowestPrice: auction.currentLowestPrice
      ? bidAmountAsNumber(auction.currentLowestPrice)
      : lowestFromBids,
    vendorsUnlocked,
    scheduledCloseAt: auction.scheduledCloseAt?.toISOString() ?? null,
    l1,
    yourStanding,
  };
}

export async function resolveVendorNameForCompany(
  vendorCompanyId: string,
): Promise<string> {
  const company = await prisma.company.findUnique({
    where: { id: vendorCompanyId },
    select: { legalName: true, tradeName: true },
  });
  if (!company) {
    return "Vendor";
  }
  return resolveVendorDisplayName(company);
}
