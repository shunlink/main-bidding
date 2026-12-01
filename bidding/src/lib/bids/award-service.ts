import type { TripLinkHandoffStatus } from "@prisma/client";

import type { TmsIndentHandoffRequest } from "@/lib/integration/tms-adapter";
import { syncTripLinkHandoffFromOutbox } from "@/lib/integration/outbox-processor";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import { getBidByIdForClient, requireLatestOffer } from "./repository";

export type AwardResult = {
  requirementId: string;
  bidId: string;
  bidAcceptanceId: string;
  tripLinkId: string;
  awardedAt: string;
  handoffStatus: TripLinkHandoffStatus;
  tmsIndentRef?: string | null;
  tmsIndentId?: string | null;
  tmsIndentNumber?: string | null;
  handoffError?: string | null;
};

function buildHandoffIdempotencyKey(requirementId: string, bidId: string): string {
  return `tms-handoff:${requirementId}:${bidId}`;
}

export async function awardRequirementToBid(input: {
  userId: string;
  clientCompanyId: string;
  requirementId: string;
  bidId: string;
  idempotencyKey?: string;
}): Promise<AwardResult> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.clientCompanyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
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

  if (requirement.status === "AWARDED" && requirement.awardedBidId) {
    if (requirement.awardedBidId === input.bidId) {
      const existingLink = await prisma.tripLink.findFirst({
        where: {
          loadRequirementId: requirement.id,
          bidId: input.bidId,
        },
      });
      const handoff = existingLink?.id
        ? await syncTripLinkHandoffFromOutbox({ tripLinkId: existingLink.id })
        : {
            handoffStatus: "PENDING" as TripLinkHandoffStatus,
            tmsIndentRef: null,
            tmsIndentId: null,
            tmsIndentNumber: null,
            lastError: null,
          };
      return {
        requirementId: requirement.id,
        bidId: input.bidId,
        bidAcceptanceId: existingLink?.bidAcceptanceId ?? "",
        tripLinkId: existingLink?.id ?? "",
        awardedAt: requirement.awardedAt?.toISOString() ?? new Date().toISOString(),
        handoffStatus: handoff.handoffStatus,
        tmsIndentRef: handoff.tmsIndentRef,
        tmsIndentId: handoff.tmsIndentId,
        tmsIndentNumber: handoff.tmsIndentNumber,
        handoffError: handoff.lastError,
      };
    }
    throw new AppError("This requirement has already been awarded.", {
      statusCode: 409,
      code: "ALREADY_AWARDED",
      expose: true,
    });
  }

  if (requirement.status !== "CURATED") {
    throw new AppError("Only curated requirements can be awarded.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_AWARDABLE",
      expose: true,
    });
  }

  const bid = await getBidByIdForClient(input.bidId, input.clientCompanyId);
  if (!bid || bid.loadRequirementId !== requirement.id) {
    throw new AppError("Bid not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (!bid.acceptance) {
    throw new AppError(
      "Award requires an agreed offer. Accept a vendor offer first.",
      {
        statusCode: 409,
        code: "NO_AGREED_OFFER",
        expose: true,
      },
    );
  }

  const latest = requireLatestOffer(bid);
  if (bid.acceptance.acceptedOfferId !== latest.id) {
    throw new AppError(
      "Only the latest accepted offer can be awarded.",
      {
        statusCode: 409,
        code: "STALE_ACCEPTED_OFFER",
        expose: true,
      },
    );
  }

  if (bid.status !== "ACTIVE") {
    throw new AppError("This bid is not eligible for award.", {
      statusCode: 409,
      code: "BID_NOT_AWARDABLE",
      expose: true,
    });
  }

  const handoffKey =
    input.idempotencyKey ?? buildHandoffIdempotencyKey(requirement.id, bid.id);

  const awardedAt = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const requirementUpdate = await tx.loadRequirement.updateMany({
      where: {
        id: requirement.id,
        clientCompanyId: input.clientCompanyId,
        status: "CURATED",
        awardedBidId: null,
      },
      data: {
        status: "AWARDED",
        awardedBidId: bid.id,
        awardedAt,
        awardedByUserId: input.userId,
        version: { increment: 1 },
      },
    });

    if (requirementUpdate.count === 0) {
      const current = await tx.loadRequirement.findUnique({
        where: { id: requirement.id },
      });
      if (
        current?.status === "AWARDED" &&
        current.awardedBidId === bid.id
      ) {
        const link = await tx.tripLink.findFirst({
          where: { loadRequirementId: current.id, bidId: bid.id },
        });
        return {
          bidAcceptanceId: bid.acceptance!.id,
          tripLinkId: link?.id ?? "",
        };
      }
      throw new AppError("Could not award this requirement.", {
        statusCode: 409,
        code: "AWARD_CONFLICT",
        expose: true,
      });
    }

    await tx.bid.update({
      where: { id: bid.id },
      data: { status: "ACCEPTED" },
    });

    await tx.bid.updateMany({
      where: {
        loadRequirementId: requirement.id,
        id: { not: bid.id },
        status: "ACTIVE",
      },
      data: { status: "SUPERSEDED" },
    });

    const existingLink = await tx.tripLink.findUnique({
      where: { idempotencyKey: handoffKey },
    });

    if (existingLink) {
      return {
        bidAcceptanceId: bid.acceptance!.id,
        tripLinkId: existingLink.id,
      };
    }

    const tripLink = await tx.tripLink.create({
      data: {
        loadRequirementId: requirement.id,
        bidId: bid.id,
        bidAcceptanceId: bid.acceptance!.id,
        idempotencyKey: handoffKey,
        handoffStatus: "PENDING",
      },
    });

    const payload: TmsIndentHandoffRequest = {
      idempotencyKey: handoffKey,
      loadRequirementId: requirement.id,
      bidId: bid.id,
      bidAcceptanceId: bid.acceptance!.id,
      vendorPriceInr: latest.vendorPriceAmount.toFixed(2),
      clientPriceInr: latest.clientPriceAmount.toFixed(2),
      currencyCode: "INR",
    };

    await tx.outboxEvent.create({
      data: {
        aggregateType: "LoadRequirement",
        aggregateId: requirement.id,
        eventType: "TMS_INDENT_HANDOFF_REQUESTED",
        payload,
      },
    });

    return {
      bidAcceptanceId: bid.acceptance!.id,
      tripLinkId: tripLink.id,
    };
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.clientCompanyId,
    entityType: "LoadRequirement",
    entityId: requirement.id,
    action: "AWARDED",
    metadata: {
      bidId: bid.id,
      bidAcceptanceId: result.bidAcceptanceId,
      tripLinkId: result.tripLinkId,
      clientPriceInr: latest.clientPriceAmount.toFixed(2),
      vendorPriceInr: latest.vendorPriceAmount.toFixed(2),
      handoffIdempotencyKey: handoffKey,
    },
  });

  const handoff = await syncTripLinkHandoffFromOutbox({
    tripLinkId: result.tripLinkId,
  });

  return {
    requirementId: requirement.id,
    bidId: bid.id,
    bidAcceptanceId: result.bidAcceptanceId,
    tripLinkId: result.tripLinkId,
    awardedAt: awardedAt.toISOString(),
    handoffStatus: handoff.handoffStatus,
    tmsIndentRef: handoff.tmsIndentRef,
    tmsIndentId: handoff.tmsIndentId,
    tmsIndentNumber: handoff.tmsIndentNumber,
    handoffError: handoff.lastError,
  };
}
