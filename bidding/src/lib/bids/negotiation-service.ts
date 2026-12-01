import { Prisma } from "@prisma/client";

import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import { getBiddingConfig } from "./config";
import {
  assertAcceptanceTurn,
  assertBidMutable,
  assertCounterofferTurn,
  assertRequirementOpenForNegotiation,
} from "./lifecycle";
import { toClientNegotiationView, toVendorNegotiationView } from "./mappers";
import {
  buildClientCounterAmounts,
  buildVendorOfferAmounts,
  loadFrozenPricingForRequirement,
  parseAndValidateClientFreightPrice,
  parseAndValidateVendorFreightPrice,
} from "./pricing-context";
import {
  getBidByIdForClient,
  getBidByIdForVendor,
  requireLatestOffer,
  requireLoadRequirement,
} from "./repository";

async function findIdempotentOffer(idempotencyKey: string) {
  return prisma.bidOffer.findUnique({
    where: { idempotencyKey },
    include: {
      bid: {
        include: {
          vendorCompany: true,
          offers: { orderBy: { sequenceNumber: "asc" } },
          acceptance: true,
          loadRequirement: true,
        },
      },
    },
  });
}

function assertNegotiationCapacity(offerCount: number): void {
  const max = getBiddingConfig().BIDDING_MAX_NEGOTIATION_OFFERS;
  if (offerCount >= max) {
    throw new AppError(
      "Maximum negotiation rounds reached for this bid.",
      {
        statusCode: 409,
        code: "NEGOTIATION_LIMIT_REACHED",
        expose: true,
      },
    );
  }
}

export async function counterVendorOffer(input: {
  userId: string;
  vendorCompanyId: string;
  bidId: string;
  vendorPriceInr: string;
  expectedLatestOfferId: string;
  idempotencyKey?: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  if (input.idempotencyKey) {
    const existing = await findIdempotentOffer(input.idempotencyKey);
    if (existing && existing.bidId === input.bidId) {
      return toVendorNegotiationView({
        bid: existing.bid,
        offers: existing.bid.offers,
        acceptance: existing.bid.acceptance,
        requirement: requireLoadRequirement(existing.bid),
      });
    }
  }

  const bid = await getBidByIdForVendor(input.bidId, input.vendorCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  assertRequirementOpenForNegotiation(requireLoadRequirement(bid).status);
  assertBidMutable(bid.status);

  if (bid.acceptance) {
    throw new AppError("This bid already has an agreed offer.", {
      statusCode: 409,
      code: "ALREADY_AGREED",
      expose: true,
    });
  }

  const latest = requireLatestOffer(bid);
  if (latest.id !== input.expectedLatestOfferId) {
    throw new AppError(
      "This offer was superseded. Refresh and try again.",
      {
        statusCode: 409,
        code: "STALE_OFFER",
        expose: true,
      },
    );
  }

  assertCounterofferTurn({
    latestOfferSide: latest.side,
    actorSide: "VENDOR",
  });

  assertNegotiationCapacity(bid.offers.length);

  const vendorPrice = parseAndValidateVendorFreightPrice(input.vendorPriceInr);
  const pricing = await loadFrozenPricingForRequirement(
    bid.loadRequirementId ?? requireLoadRequirement(bid).id,
  );
  const amounts = buildVendorOfferAmounts(vendorPrice, pricing);

  const nextSequence = latest.sequenceNumber + 1;

  await prisma.$transaction(async (tx) => {
    const updated = await tx.bid.updateMany({
      where: { id: bid.id, status: "ACTIVE" },
      data: { updatedAt: new Date() },
    });
    if (updated.count === 0) {
      throw new AppError("Could not submit counteroffer.", {
        statusCode: 409,
        code: "COUNTER_CONFLICT",
        expose: true,
      });
    }

    await tx.bidOffer.create({
      data: {
        bidId: bid.id,
        sequenceNumber: nextSequence,
        side: "VENDOR",
        vendorPriceAmount: amounts.vendorPriceAmount,
        clientPriceAmount: amounts.clientPriceAmount,
        currencyCode: amounts.currencyCode,
        pricingPolicyVersionId: amounts.pricingPolicyVersionId,
        createdByUserId: input.userId,
        priorOfferId: latest.id,
        idempotencyKey: input.idempotencyKey ?? null,
      },
    });
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.vendorCompanyId,
    entityType: "Bid",
    entityId: bid.id,
    action: "VENDOR_COUNTEROFFER",
    metadata: {
      sequenceNumber: nextSequence,
      vendorPriceInr: vendorPrice.toFixed(2),
      clientPriceInr: amounts.clientPriceAmount.toFixed(2),
    },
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

export async function counterClientOffer(input: {
  userId: string;
  clientCompanyId: string;
  bidId: string;
  clientPriceInr: string;
  expectedLatestOfferId: string;
  idempotencyKey?: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.clientCompanyId,
    kind: "CLIENT",
  });

  if (input.idempotencyKey) {
    const existing = await findIdempotentOffer(input.idempotencyKey);
    if (existing && existing.bidId === input.bidId) {
      return toClientNegotiationView({
        bid: existing.bid,
        vendor: existing.bid.vendorCompany,
        offers: existing.bid.offers,
        acceptance: existing.bid.acceptance,
        requirement: requireLoadRequirement(existing.bid),
      });
    }
  }

  const bid = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  assertRequirementOpenForNegotiation(requireLoadRequirement(bid).status);
  assertBidMutable(bid.status);

  if (bid.acceptance) {
    throw new AppError("This bid already has an agreed offer.", {
      statusCode: 409,
      code: "ALREADY_AGREED",
      expose: true,
    });
  }

  const latest = requireLatestOffer(bid);
  if (latest.id !== input.expectedLatestOfferId) {
    throw new AppError(
      "This offer was superseded. Refresh and try again.",
      {
        statusCode: 409,
        code: "STALE_OFFER",
        expose: true,
      },
    );
  }

  assertCounterofferTurn({
    latestOfferSide: latest.side,
    actorSide: "CLIENT",
  });

  assertNegotiationCapacity(bid.offers.length);

  const clientPrice = parseAndValidateClientFreightPrice(input.clientPriceInr);
  const pricing = await loadFrozenPricingForRequirement(
    bid.loadRequirementId ?? requireLoadRequirement(bid).id,
  );
  const amounts = buildClientCounterAmounts(clientPrice, pricing);

  const nextSequence = latest.sequenceNumber + 1;

  await prisma.$transaction(async (tx) => {
    const updated = await tx.bid.updateMany({
      where: { id: bid.id, status: "ACTIVE" },
      data: { updatedAt: new Date() },
    });
    if (updated.count === 0) {
      throw new AppError("Could not submit counteroffer.", {
        statusCode: 409,
        code: "COUNTER_CONFLICT",
        expose: true,
      });
    }

    await tx.bidOffer.create({
      data: {
        bidId: bid.id,
        sequenceNumber: nextSequence,
        side: "CLIENT",
        vendorPriceAmount: amounts.vendorPriceAmount,
        clientPriceAmount: amounts.clientPriceAmount,
        currencyCode: amounts.currencyCode,
        pricingPolicyVersionId: amounts.pricingPolicyVersionId,
        createdByUserId: input.userId,
        priorOfferId: latest.id,
        idempotencyKey: input.idempotencyKey ?? null,
      },
    });
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.clientCompanyId,
    entityType: "Bid",
    entityId: bid.id,
    action: "CLIENT_COUNTEROFFER",
    metadata: {
      sequenceNumber: nextSequence,
      clientPriceInr: clientPrice.toFixed(2),
      vendorPriceInr: amounts.vendorPriceAmount.toFixed(2),
    },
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

export async function acceptLatestOffer(input: {
  userId: string;
  companyId: string;
  kind: "CLIENT" | "VENDOR";
  bidId: string;
  offerId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: input.kind,
  });

  const bid =
    input.kind === "CLIENT"
      ? await getBidByIdForClient(input.bidId, input.companyId)
      : await getBidByIdForVendor(input.bidId, input.companyId);

  if (!bid) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  assertRequirementOpenForNegotiation(requireLoadRequirement(bid).status);
  assertBidMutable(bid.status);

  if (bid.acceptance) {
    if (bid.acceptance.acceptedOfferId === input.offerId) {
      return input.kind === "CLIENT"
        ? toClientNegotiationView({
            bid,
            vendor: bid.vendorCompany,
            offers: bid.offers,
            acceptance: bid.acceptance,
            requirement: requireLoadRequirement(bid),
          })
        : toVendorNegotiationView({
            bid,
            offers: bid.offers,
            acceptance: bid.acceptance,
            requirement: requireLoadRequirement(bid),
          });
    }
    throw new AppError("This bid already has an agreed offer.", {
      statusCode: 409,
      code: "ALREADY_AGREED",
      expose: true,
    });
  }

  const otherAgreedBid = await prisma.bid.findFirst({
    where: {
      loadRequirementId: bid.loadRequirementId,
      id: { not: bid.id },
      status: "ACTIVE",
      acceptance: { isNot: null },
    },
    select: { id: true },
  });
  if (otherAgreedBid) {
    throw new AppError(
      "You have already agreed to another vendor's offer on this load. Award that bid or reject it before agreeing with a different vendor.",
      {
        statusCode: 409,
        code: "OTHER_VENDOR_ALREADY_AGREED",
        expose: true,
      },
    );
  }

  const latest = requireLatestOffer(bid);
  if (latest.id !== input.offerId) {
    throw new AppError(
      "Only the latest offer can be accepted.",
      {
        statusCode: 409,
        code: "STALE_OFFER",
        expose: true,
      },
    );
  }

  const actorSide = input.kind === "CLIENT" ? "CLIENT" : "VENDOR";
  assertAcceptanceTurn({
    latestOfferSide: latest.side,
    actorSide,
  });

  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.bid.updateMany({
        where: { id: bid.id, status: "ACTIVE" },
        data: { updatedAt: new Date() },
      });
      if (updated.count === 0) {
        throw new AppError("Could not accept this offer.", {
          statusCode: 409,
          code: "ACCEPT_CONFLICT",
          expose: true,
        });
      }

      await tx.bidAcceptance.create({
        data: {
          bidId: bid.id,
          acceptedOfferId: latest.id,
          acceptedByUserId: input.userId,
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const refreshed =
        input.kind === "CLIENT"
          ? await getBidByIdForClient(input.bidId, input.companyId)
          : await getBidByIdForVendor(input.bidId, input.companyId);
      if (refreshed?.acceptance) {
        return input.kind === "CLIENT"
          ? toClientNegotiationView({
              bid: refreshed,
              vendor: refreshed.vendorCompany,
              offers: refreshed.offers,
              acceptance: refreshed.acceptance,
              requirement: requireLoadRequirement(refreshed),
            })
          : toVendorNegotiationView({
              bid: refreshed,
              offers: refreshed.offers,
              acceptance: refreshed.acceptance,
              requirement: requireLoadRequirement(refreshed),
            });
      }
    }
    throw error;
  }

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Bid",
    entityId: bid.id,
    action: "OFFER_ACCEPTED",
    metadata: {
      acceptedOfferId: latest.id,
      clientPriceInr: latest.clientPriceAmount.toFixed(2),
    },
  });

  const refreshed =
    input.kind === "CLIENT"
      ? await getBidByIdForClient(input.bidId, input.companyId)
      : await getBidByIdForVendor(input.bidId, input.companyId);

  if (!refreshed) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  return input.kind === "CLIENT"
    ? toClientNegotiationView({
        bid: refreshed,
        vendor: refreshed.vendorCompany,
        offers: refreshed.offers,
        acceptance: refreshed.acceptance,
        requirement: requireLoadRequirement(refreshed),
      })
    : toVendorNegotiationView({
        bid: refreshed,
        offers: refreshed.offers,
        acceptance: refreshed.acceptance,
        requirement: requireLoadRequirement(refreshed),
      });
}
