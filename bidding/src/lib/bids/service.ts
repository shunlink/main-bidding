import { Prisma, type BidStatus } from "@prisma/client";

import type { ClientBidListItem } from "@/features/bids/types";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { assertCanSubmitBid } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import {
  assertClientMayRejectBid,
  assertRequirementOpenForNegotiation,
  assertVendorMayWithdraw,
} from "./lifecycle";
import {
  toClientBidListItem,
  toClientNegotiationView,
  toVendorBidListItem,
  toVendorNegotiationView,
} from "./mappers";
import {
  buildVendorOfferAmounts,
  loadFrozenPricingForRequirement,
  parseAndValidateVendorFreightPrice,
} from "./pricing-context";
import {
  countActiveVendorVehicles,
  getBidByIdForClient,
  getBidByIdForVendor,
  getBidForRequirementAndVendor,
  latestOffer,
  requireLoadRequirement,
} from "./repository";
import type { clientBidsListQuerySchema, vendorBidsListQuerySchema } from "./validation";
import type { z } from "zod";

async function loadPublishedRequirement(requirementId: string) {
  const requirement = await prisma.loadRequirement.findUnique({
    where: { id: requirementId },
  });
  if (!requirement) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return requirement;
}

function assertVendorNotSelfBid(
  vendorCompanyId: string,
  clientCompanyId: string,
): void {
  if (vendorCompanyId === clientCompanyId) {
    throw new AppError("You cannot bid on your own requirement.", {
      statusCode: 403,
      code: "SELF_BID_FORBIDDEN",
      expose: true,
    });
  }
}

export async function submitVendorBid(input: {
  userId: string;
  vendorCompanyId: string;
  requirementId: string;
  vendorPriceInr: string;
  idempotencyKey?: string;
}) {
  await assertCanSubmitBid({
    userId: input.userId,
    companyId: input.vendorCompanyId,
  });
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const requirement = await loadPublishedRequirement(input.requirementId);

  if (requirement.status === "AUCTION_LIVE") {
    const liveAuction = await prisma.auction.findFirst({
      where: { loadRequirementId: requirement.id, status: "LIVE" },
      select: { id: true },
    });
    if (liveAuction) {
      throw new AppError(
        "This load is in a live reverse auction. Submit your bid from the auction room.",
        {
          statusCode: 409,
          code: "USE_AUCTION_BID",
          expose: true,
        },
      );
    }
  }

  assertRequirementOpenForNegotiation(requirement.status);
  assertVendorNotSelfBid(input.vendorCompanyId, requirement.clientCompanyId);

  const vendorPrice = parseAndValidateVendorFreightPrice(input.vendorPriceInr);
  const pricing = await loadFrozenPricingForRequirement(requirement.id);
  const amounts = buildVendorOfferAmounts(vendorPrice, pricing);

  if (input.idempotencyKey) {
    const existingOffer = await prisma.bidOffer.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: {
        bid: {
          include: {
            offers: { orderBy: { sequenceNumber: "asc" } },
            acceptance: true,
            loadRequirement: true,
          },
        },
      },
    });
    if (
      existingOffer &&
      existingOffer.bid.vendorCompanyId === input.vendorCompanyId &&
      existingOffer.bid.loadRequirementId === requirement.id
    ) {
      return toVendorNegotiationView({
        bid: existingOffer.bid,
        offers: existingOffer.bid.offers,
        acceptance: existingOffer.bid.acceptance,
        requirement: requireLoadRequirement(existingOffer.bid),
      });
    }
  }

  const existing = await getBidForRequirementAndVendor(
    requirement.id,
    input.vendorCompanyId,
  );
  if (existing) {
    throw new AppError("You have already submitted a bid for this requirement.", {
      statusCode: 409,
      code: "DUPLICATE_BID",
      expose: true,
    });
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const bid = await tx.bid.create({
        data: {
          loadRequirementId: requirement.id,
          vendorCompanyId: input.vendorCompanyId,
          status: "ACTIVE",
        },
      });

      await tx.bidOffer.create({
        data: {
          bidId: bid.id,
          sequenceNumber: 1,
          side: "VENDOR",
          vendorPriceAmount: amounts.vendorPriceAmount,
          clientPriceAmount: amounts.clientPriceAmount,
          currencyCode: amounts.currencyCode,
          pricingPolicyVersionId: amounts.pricingPolicyVersionId,
          createdByUserId: input.userId,
          idempotencyKey: input.idempotencyKey ?? null,
        },
      });

      return tx.bid.findFirstOrThrow({
        where: { id: bid.id },
        include: {
          offers: { orderBy: { sequenceNumber: "asc" } },
          acceptance: true,
          loadRequirement: true,
        },
      });
    });

    await logAuditEvent({
      actorUserId: input.userId,
      companyId: input.vendorCompanyId,
      entityType: "Bid",
      entityId: created.id,
      action: "SUBMITTED",
      metadata: {
        loadRequirementId: requirement.id,
        vendorPriceInr: vendorPrice.toFixed(2),
        clientPriceInr: amounts.clientPriceAmount.toFixed(2),
        pricingPolicyVersionId: amounts.pricingPolicyVersionId,
      },
    });

    return toVendorNegotiationView({
      bid: created,
      offers: created.offers,
      acceptance: created.acceptance,
      requirement: requireLoadRequirement(created),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const raced = await getBidForRequirementAndVendor(
        requirement.id,
        input.vendorCompanyId,
      );
      if (raced) {
        return toVendorNegotiationView({
          bid: raced,
          offers: raced.offers,
          acceptance: raced.acceptance,
          requirement: requireLoadRequirement(raced),
        });
      }
    }
    throw error;
  }
}

export async function withdrawVendorBid(input: {
  userId: string;
  vendorCompanyId: string;
  bidId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const bid = await getBidByIdForVendor(input.bidId, input.vendorCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  assertRequirementOpenForNegotiation(requireLoadRequirement(bid).status);
  assertVendorMayWithdraw(bid.status);

  const updated = await prisma.bid.updateMany({
    where: { id: bid.id, status: "ACTIVE" },
    data: { status: "WITHDRAWN" },
  });

  if (updated.count === 0) {
    throw new AppError("Could not withdraw this bid.", {
      statusCode: 409,
      code: "WITHDRAW_CONFLICT",
      expose: true,
    });
  }

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.vendorCompanyId,
    entityType: "Bid",
    entityId: bid.id,
    action: "WITHDRAWN",
    metadata: { loadRequirementId: bid.loadRequirementId },
  });

  const refreshed = await getBidByIdForVendor(input.bidId, input.vendorCompanyId);
  if (!refreshed) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  return toVendorNegotiationView({
    bid: refreshed,
    offers: refreshed.offers,
    acceptance: refreshed.acceptance,
    requirement: requireLoadRequirement(refreshed),
  });
}

export async function rejectClientBid(input: {
  userId: string;
  clientCompanyId: string;
  bidId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.clientCompanyId,
    kind: "CLIENT",
  });

  const bid = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  assertRequirementOpenForNegotiation(requireLoadRequirement(bid).status);
  assertClientMayRejectBid(bid.status);

  const updated = await prisma.bid.updateMany({
    where: { id: bid.id, status: "ACTIVE" },
    data: { status: "REJECTED" },
  });

  if (updated.count === 0) {
    throw new AppError("Could not reject this bid.", {
      statusCode: 409,
      code: "REJECT_CONFLICT",
      expose: true,
    });
  }

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.clientCompanyId,
    entityType: "Bid",
    entityId: bid.id,
    action: "REJECTED",
    metadata: { loadRequirementId: bid.loadRequirementId },
  });

  const refreshed = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!refreshed) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  return toClientNegotiationView({
    bid: refreshed,
    vendor: refreshed.vendorCompany,
    offers: refreshed.offers,
    acceptance: refreshed.acceptance,
    requirement: requireLoadRequirement(refreshed),
  });
}

export async function listClientBidsForRequirement(input: {
  userId: string;
  clientCompanyId: string;
  requirementId: string;
  query: z.infer<typeof clientBidsListQuerySchema>;
}): Promise<{ items: ClientBidListItem[]; total: number; page: number; pageSize: number }> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.clientCompanyId,
    kind: "CLIENT",
  });

  const requirement = await prisma.loadRequirement.findFirst({
    where: {
      id: input.requirementId,
      clientCompanyId: input.clientCompanyId,
    },
  });

  if (!requirement) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const where: Prisma.BidWhereInput = {
    loadRequirementId: requirement.id,
  };

  if (input.query.status === "ACTIVE") {
    where.status = "ACTIVE";
    where.acceptance = null;
  } else if (input.query.status === "AGREED") {
    where.acceptance = { isNot: null };
  } else if (input.query.status === "CLOSED") {
    where.status = {
      in: ["WITHDRAWN", "REJECTED", "SUPERSEDED", "ACCEPTED"] satisfies BidStatus[],
    };
  }

  const [total, bids] = await prisma.$transaction([
    prisma.bid.count({ where }),
    prisma.bid.findMany({
      where,
      include: {
        vendorCompany: true,
        offers: { orderBy: { sequenceNumber: "desc" }, take: 1 },
        acceptance: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (input.query.page - 1) * input.query.pageSize,
      take: input.query.pageSize,
    }),
  ]);

  const items: ClientBidListItem[] = [];
  for (const bid of bids) {
    const vehicleCount = await countActiveVendorVehicles(bid.vendorCompanyId);
    items.push(
      toClientBidListItem({
        bid,
        vendor: bid.vendorCompany,
        latestOffer: bid.offers[0] ?? null,
        acceptance: bid.acceptance,
        requirement,
        vehicleCount,
      }),
    );
  }

  return {
    items,
    total,
    page: input.query.page,
    pageSize: input.query.pageSize,
  };
}

export async function getClientBidNegotiation(input: {
  userId: string;
  clientCompanyId: string;
  bidId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.clientCompanyId,
    kind: "CLIENT",
  });

  const bid = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  return toClientNegotiationView({
    bid,
    vendor: bid.vendorCompany,
    offers: bid.offers,
    acceptance: bid.acceptance,
    requirement: requireLoadRequirement(bid),
  });
}

export async function listVendorBidsForCompany(input: {
  userId: string;
  vendorCompanyId: string;
  query: z.infer<typeof vendorBidsListQuerySchema>;
}): Promise<{
  items: Awaited<ReturnType<typeof toVendorBidListItem>>[];
  total: number;
  page: number;
  pageSize: number;
}> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const where: Prisma.BidWhereInput = {
    vendorCompanyId: input.vendorCompanyId,
    loadRequirement: { isNot: null },
  };

  if (input.query.status === "ACTIVE") {
    where.status = "ACTIVE";
    where.acceptance = null;
  } else if (input.query.status === "AGREED") {
    where.acceptance = { isNot: null };
  } else if (input.query.status === "CLOSED") {
    where.status = {
      in: ["WITHDRAWN", "REJECTED", "SUPERSEDED", "ACCEPTED"] satisfies BidStatus[],
    };
  }

  const [total, bids] = await prisma.$transaction([
    prisma.bid.count({ where }),
    prisma.bid.findMany({
      where,
      include: {
        loadRequirement: true,
        offers: { orderBy: { sequenceNumber: "desc" }, take: 1 },
        acceptance: true,
      },
      orderBy: { updatedAt: "desc" },
      skip: (input.query.page - 1) * input.query.pageSize,
      take: input.query.pageSize,
    }),
  ]);

  const items = bids.flatMap((bid) => {
    if (!bid.loadRequirement) return [];
    return [
      toVendorBidListItem({
        bid,
        latestOffer: bid.offers[0] ?? null,
        acceptance: bid.acceptance,
        requirement: bid.loadRequirement,
      }),
    ];
  });

  return {
    items,
    total,
    page: input.query.page,
    pageSize: input.query.pageSize,
  };
}

export async function getVendorBidForRequirement(input: {
  userId: string;
  vendorCompanyId: string;
  requirementId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const bid = await getBidForRequirementAndVendor(
    input.requirementId,
    input.vendorCompanyId,
  );

  if (!bid) {
    return null;
  }

  return toVendorNegotiationView({
    bid,
    offers: bid.offers,
    acceptance: bid.acceptance,
    requirement: requireLoadRequirement(bid),
  });
}

export async function getVendorBidNegotiation(input: {
  userId: string;
  vendorCompanyId: string;
  bidId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const bid = await getBidByIdForVendor(input.bidId, input.vendorCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  return toVendorNegotiationView({
    bid,
    offers: bid.offers,
    acceptance: bid.acceptance,
    requirement: requireLoadRequirement(bid),
  });
}

export async function assertClientCannotSeeCompetitorBids(input: {
  clientCompanyId: string;
  requirementId: string;
  bidId: string;
}) {
  const bid = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!bid || bid.loadRequirementId !== input.requirementId) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return bid;
}

export { latestOffer };
