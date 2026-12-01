import Decimal from "decimal.js";

import { formatRouteSummary, parseTiming } from "@/lib/client-requirements/mappers";
import { nextStatusForAction } from "@/lib/client-requirements/lifecycle";
import { prisma } from "@/lib/db";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { AppError } from "@/lib/security/errors";
import { enqueueCuratedAwardHandoff } from "@/lib/auction/admin-service";
import { logAuditEvent } from "@/lib/audit/log-audit-event";

export type ClientCuratedQuoteOption = {
  id: string;
  clientPriceInr: string;
};

export type ClientCuratedAwardView = {
  requirement: {
    id: string;
    status: "CURATED";
    title: string;
    routeSummary: string;
    vehicleType: string;
    pickupAt: string;
    materialDescription: string;
  };
  quotes: ClientCuratedQuoteOption[];
};

export async function getClientCuratedAwardView(input: {
  userId: string;
  requirementId: string;
  clientCompanyId: string;
}): Promise<ClientCuratedAwardView> {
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
    include: {
      auction: {
        include: {
          curatedQuotes: {
            select: {
              id: true,
              clientPrice: true,
            },
            orderBy: { clientPrice: "asc" },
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

  if (requirement.status !== "CURATED") {
    throw new AppError("This requirement is not ready for award selection.", {
      statusCode: 409,
      code: "NOT_CURATED",
      expose: true,
    });
  }

  const quotes = requirement.auction?.curatedQuotes ?? [];
  if (quotes.length === 0) {
    throw new AppError("No curated quotes are available yet.", {
      statusCode: 404,
      code: "NO_QUOTES",
      expose: true,
    });
  }

  const timing = parseTiming(requirement.timing);

  return {
    requirement: {
      id: requirement.id,
      status: "CURATED",
      title: requirement.title,
      routeSummary: formatRouteSummary(
        requirement.originSummary,
        requirement.destinationSummary,
      ),
      vehicleType: requirement.vehicleType,
      pickupAt: timing.pickupAt,
      materialDescription: requirement.materialDescription,
    },
    quotes: quotes.map((quote) => ({
      id: quote.id,
      clientPriceInr: new Decimal(quote.clientPrice.toString()).toFixed(2),
    })),
  };
}

export type AwardCuratedQuoteResult = {
  requirementId: string;
  quoteId: string;
  status: "AWARDED" | "INDENT_CREATED";
  vendorCompanyId: string;
  vendorPrice: string;
  clientPrice: string;
  awardedAt: string;
  handoffStatus?: "SUCCEEDED" | "PENDING";
  indentNumber?: string | null;
  handoffError?: string | null;
};

export async function awardCuratedQuote(input: {
  userId: string;
  requirementId: string;
  clientCompanyId: string;
  quoteId: string;
  penaltyAccepted: boolean;
}): Promise<AwardCuratedQuoteResult> {
  if (!input.penaltyAccepted) {
    throw new AppError(
      "You must accept the penalty terms before awarding this quote.",
      {
        statusCode: 400,
        code: "PENALTY_NOT_ACCEPTED",
        expose: true,
      },
    );
  }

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
    include: {
      auction: {
        include: {
          curatedQuotes: true,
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

  if (requirement.status === "AWARDED") {
    const selected = requirement.auction?.curatedQuotes.find((q) => q.isSelected);
    if (selected?.id === input.quoteId) {
      return {
        requirementId: requirement.id,
        quoteId: selected.id,
        status: "AWARDED",
        vendorCompanyId: selected.vendorCompanyId,
        vendorPrice: selected.vendorPrice.toFixed(2),
        clientPrice: selected.clientPrice.toFixed(2),
        awardedAt: requirement.awardedAt?.toISOString() ?? new Date().toISOString(),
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

  if (!requirement.auction) {
    throw new AppError("No auction is linked to this requirement.", {
      statusCode: 409,
      code: "AUCTION_NOT_FOUND",
      expose: true,
    });
  }

  const quote = requirement.auction.curatedQuotes.find(
    (row) => row.id === input.quoteId,
  );

  if (!quote) {
    throw new AppError("Curated quote not found for this requirement.", {
      statusCode: 404,
      code: "QUOTE_NOT_FOUND",
      expose: true,
    });
  }

  const awardedAt = new Date();
  const nextStatus = nextStatusForAction(requirement.status, "award");

  const vendorBid = await prisma.bid.findUnique({
    where: {
      auctionId_vendorCompanyId: {
        auctionId: requirement.auction.id,
        vendorCompanyId: quote.vendorCompanyId,
      },
    },
    select: { id: true },
  });

  await prisma.$transaction(async (tx) => {
    const requirementUpdate = await tx.loadRequirement.updateMany({
      where: {
        id: requirement.id,
        clientCompanyId: input.clientCompanyId,
        status: "CURATED",
      },
      data: {
        status: nextStatus,
        awardedAt,
        awardedByUserId: input.userId,
        awardedBidId: vendorBid?.id ?? null,
        version: { increment: 1 },
      },
    });

    if (requirementUpdate.count === 0) {
      throw new AppError("Could not award this requirement.", {
        statusCode: 409,
        code: "AWARD_CONFLICT",
        expose: true,
      });
    }

    await tx.curatedQuote.updateMany({
      where: { auctionId: requirement.auction!.id },
      data: { isSelected: false, penaltyAccepted: false },
    });

    await tx.curatedQuote.update({
      where: { id: quote.id },
      data: {
        isSelected: true,
        penaltyAccepted: true,
      },
    });
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.clientCompanyId,
    entityType: "LoadRequirement",
    entityId: requirement.id,
    action: "CURATED_QUOTE_AWARDED",
    metadata: {
      quoteId: quote.id,
      vendorCompanyId: quote.vendorCompanyId,
      vendorPrice: quote.vendorPrice.toFixed(2),
      clientPrice: quote.clientPrice.toFixed(2),
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: quote.vendorCompanyId,
    entityType: "LoadRequirement",
    entityId: requirement.id,
    action: "VENDOR_SELECTED_FOR_AWARD",
    metadata: {
      quoteId: quote.id,
      clientCompanyId: input.clientCompanyId,
    },
  });

  const handoff = await enqueueCuratedAwardHandoff(requirement.id);
  const finalStatus =
    handoff.handoffStatus === "SUCCEEDED" ? "INDENT_CREATED" : "AWARDED";

  return {
    requirementId: requirement.id,
    quoteId: quote.id,
    status: finalStatus,
    vendorCompanyId: quote.vendorCompanyId,
    vendorPrice: quote.vendorPrice.toFixed(2),
    clientPrice: quote.clientPrice.toFixed(2),
    awardedAt: awardedAt.toISOString(),
    handoffStatus: handoff.handoffStatus,
    indentNumber: handoff.indentNumber ?? null,
    handoffError: handoff.handoffError ?? null,
  };
}
