import Decimal from "decimal.js";

import { isAuctionBiddingOpen } from "@/lib/auction/auction-close-schedule";
import { tryCloseAuctionIfDue } from "@/lib/auction/close-due-auctions";
import {
  assertBidBeatsCurrentLowest,
  updateAuctionLowestPriceWithLock,
} from "@/lib/auction/auction-update";
import { MIN_BID_DECREMENT_INR } from "@/lib/auction/constants";
import { publishAuctionPriceDrop } from "@/lib/auction/events";
import { getHouseVendorCompanyId, isHouseVendorCompany } from "@/lib/auction/house-vendor";
import {
  isOpeningBidAmountValid,
  openingBidCapInr,
} from "@/lib/auction/opening-bid-policy";
import { assertCanSubmitBid } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { parseMoneyAmount } from "@/lib/pricing/policy";
import { AppError } from "@/lib/security/errors";

export type SubmitVendorAuctionBidResult = {
  bidId: string;
  auctionId: string;
  vendorCompanyId: string;
  bidAmount: string;
  currentLowestPrice: string;
  auctionVersion: number;
};

export async function submitVendorBid(input: {
  userId: string;
  auctionId: string;
  vendorCompanyId: string;
  bidAmount: number;
}): Promise<SubmitVendorAuctionBidResult> {
  await assertCanSubmitBid({
    userId: input.userId,
    companyId: input.vendorCompanyId,
  });
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const amount = parseMoneyAmount(input.bidAmount);

  await tryCloseAuctionIfDue(input.auctionId);

  const result = await prisma.$transaction(async (tx) => {
    const auction = await tx.auction.findUnique({
      where: { id: input.auctionId },
      include: { loadRequirement: true },
    });

    if (!auction) {
      throw new AppError("Auction not found.", {
        statusCode: 404,
        code: "NOT_FOUND",
        expose: true,
      });
    }

    const requirement = auction.loadRequirement;

    if (requirement) {
      if (requirement.status === "PUBLISHED") {
        throw new AppError(
          "Bidding opens only after the broker starts the auction.",
          {
            statusCode: 409,
            code: "AUCTION_NOT_STARTED",
            expose: true,
          },
        );
      }

      if (requirement.status !== "AUCTION_LIVE") {
        throw new AppError("This requirement is not open for auction bidding.", {
          statusCode: 409,
          code: "REQUIREMENT_NOT_AUCTION_LIVE",
          expose: true,
        });
      }
    } else if (!auction.loadRequirementId) {
      throw new AppError("Auction is not linked to a load requirement.", {
        statusCode: 409,
        code: "REQUIREMENT_NOT_LINKED",
        expose: true,
      });
    }

    if (auction.status !== "LIVE") {
      throw new AppError("This auction is not live.", {
        statusCode: 409,
        code: "AUCTION_NOT_LIVE",
        expose: true,
      });
    }

    if (!isAuctionBiddingOpen(auction)) {
      throw new AppError("This auction has closed for bidding.", {
        statusCode: 409,
        code: "AUCTION_CLOSED",
        expose: true,
      });
    }

    const houseCompanyId = getHouseVendorCompanyId();
    const openingPhase = auction.vendorsUnlockedAt == null;

    if (openingPhase) {
      if (!houseCompanyId) {
        throw new AppError("Auction is not open for bidding yet.", {
          statusCode: 409,
          code: "HOUSE_BID_PENDING",
          expose: true,
        });
      }
      if (!isHouseVendorCompany(input.vendorCompanyId)) {
        throw new AppError(
          "This auction is not visible until the opening bid is placed.",
          {
            statusCode: 409,
            code: "HOUSE_BID_PENDING",
            expose: true,
          },
        );
      }
      const budget = requirement?.clientBudgetAmount ?? null;
      const openingCheck = isOpeningBidAmountValid({
        bidAmount: amount,
        clientBudgetAmount: budget,
      });
      if (!openingCheck.ok) {
        if (openingCheck.reason === "NO_BUDGET") {
          throw new AppError(
            "Client budget is required for this auction.",
            {
              statusCode: 422,
              code: "CLIENT_BUDGET_REQUIRED",
              expose: true,
            },
          );
        }
        const capInr = openingBidCapInr(budget!).toFixed(2);
        throw new AppError(`Opening bid cannot exceed ₹${capInr}.`, {
          statusCode: 422,
          code: "OPENING_BID_ABOVE_CAP",
          expose: true,
        });
      }
    }

    const leaderBid = await tx.bid.findFirst({
      where: { auctionId: input.auctionId, status: "ACTIVE" },
      orderBy: [{ bidAmount: "asc" }, { updatedAt: "asc" }],
    });

    if (leaderBid?.vendorCompanyId === input.vendorCompanyId) {
      throw new AppError(
        "You already hold the lowest bid. Wait until a competitor outbids you.",
        {
          statusCode: 409,
          code: "ALREADY_LOWEST_LEADER",
          expose: true,
        },
      );
    }

    const currentLowest = auction.currentLowestPrice
      ? new Decimal(auction.currentLowestPrice.toString())
      : null;

    assertBidBeatsCurrentLowest({
      bidAmount: amount,
      currentLowestPrice: currentLowest,
      minDecrementInr: MIN_BID_DECREMENT_INR,
    });

    const loadRequirementId = auction.loadRequirementId;
    if (!loadRequirementId) {
      throw new AppError("Auction is not linked to a load requirement.", {
        statusCode: 409,
        code: "REQUIREMENT_NOT_LINKED",
        expose: true,
      });
    }

    const existingBid =
      (await tx.bid.findUnique({
        where: {
          auctionId_vendorCompanyId: {
            auctionId: input.auctionId,
            vendorCompanyId: input.vendorCompanyId,
          },
        },
      })) ??
      (await tx.bid.findUnique({
        where: {
          loadRequirementId_vendorCompanyId: {
            loadRequirementId,
            vendorCompanyId: input.vendorCompanyId,
          },
        },
      }));

    if (
      existingBid?.auctionId &&
      existingBid.auctionId !== input.auctionId
    ) {
      throw new AppError("You have already submitted a bid for this auction.", {
        statusCode: 409,
        code: "DUPLICATE_BID",
        expose: true,
      });
    }

    if (existingBid && existingBid.status !== "ACTIVE") {
      throw new AppError("This bid is no longer active.", {
        statusCode: 409,
        code: "BID_NOT_ACTIVE",
        expose: true,
      });
    }

    await updateAuctionLowestPriceWithLock({
      tx,
      auctionId: input.auctionId,
      expectedVersion: auction.version,
      bidAmount: amount,
    });

    const bid = existingBid
      ? await tx.bid.update({
          where: { id: existingBid.id },
          data: {
            auctionId: input.auctionId,
            loadRequirementId,
            bidAmount: amount,
            status: "ACTIVE",
          },
        })
      : await tx.bid.create({
          data: {
            auctionId: input.auctionId,
            loadRequirementId,
            vendorCompanyId: input.vendorCompanyId,
            status: "ACTIVE",
            bidAmount: amount,
          },
        });

    const bidEvent = await tx.auctionBidEvent.create({
      data: {
        auctionId: input.auctionId,
        bidId: bid.id,
        vendorCompanyId: input.vendorCompanyId,
        bidAmount: amount,
      },
    });

    if (openingPhase) {
      await tx.auction.update({
        where: { id: input.auctionId },
        data: { vendorsUnlockedAt: new Date() },
      });
    }

    const refreshed = await tx.auction.findUniqueOrThrow({
      where: { id: input.auctionId },
    });

    return {
      bid,
      bidEvent,
      auctionVersion: refreshed.version,
      currentLowestPrice: refreshed.currentLowestPrice!,
    };
  });

  const bidAmount = amount.toNumber();
  const vendor = await prisma.company.findUnique({
    where: { id: input.vendorCompanyId },
    select: { legalName: true },
  });
  const vendorName = vendor?.legalName?.trim() || "Vendor";

  publishAuctionPriceDrop(input.auctionId, {
    id: result.bid.id,
    eventId: result.bidEvent.id,
    bidAmount,
    vendorName,
    vendorCompanyId: input.vendorCompanyId,
    createdAt: result.bid.createdAt.toISOString(),
    occurredAt: result.bidEvent.createdAt.toISOString(),
  });

  const lowest = new Decimal(result.currentLowestPrice.toString());

  return {
    bidId: result.bid.id,
    auctionId: input.auctionId,
    vendorCompanyId: input.vendorCompanyId,
    bidAmount: amount.toFixed(2),
    currentLowestPrice: lowest.toFixed(2),
    auctionVersion: result.auctionVersion,
  };
}
