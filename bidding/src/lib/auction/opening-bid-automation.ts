import { logAuditEvent } from "@/lib/audit/log-audit-event";
import {
  getHouseVendorCompanyId,
  getOpeningBidMarginRate,
} from "@/lib/auction/house-vendor";
import {
  isAutoOpeningBidEnabled,
  resolveHouseVendorBidActor,
} from "@/lib/auction/house-vendor-actor";
import { openingBidCapInr } from "@/lib/auction/opening-bid-policy";
import { submitVendorBid } from "@/lib/auction/vendor-service";
import { prisma } from "@/lib/db";

export type AutoOpeningBidResult =
  | { placed: true; bidAmount: string; bidId: string }
  | { placed: false; reason: string };

const OPENING_BID_SKIP_NOTES: Record<string, string> = {
  AUTO_OPENING_DISABLED:
    "Automatic opening bid is disabled. Set BIDDING_AUTO_OPENING_BID or configure the house vendor.",
  NO_HOUSE_VENDOR:
    "House vendor is not configured. Set BIDDING_HOUSE_VENDOR_COMPANY_ID.",
  NO_HOUSE_ACTOR:
    "No active admin user found for the house vendor company (run seed or check BIDDING_HOUSE_VENDOR_USER_ID).",
  AUCTION_NOT_LIVE: "Auction is not live; opening bid was not placed.",
  ALREADY_UNLOCKED: "Vendors are already unlocked; opening bid step was skipped.",
  OPENING_BID_EXISTS: "A house opening bid already exists for this auction.",
  NO_BUDGET: "Client budget is missing; opening bid was not placed.",
  SUBMIT_FAILED: "Could not place the automated opening bid. Check server logs or audit events.",
};

export function openingBidSkipNote(reason: string): string {
  return OPENING_BID_SKIP_NOTES[reason] ?? `Opening bid was not placed (${reason}).`;
}

export async function placeAutomatedOpeningBid(
  auctionId: string,
): Promise<AutoOpeningBidResult> {
  if (!isAutoOpeningBidEnabled()) {
    return { placed: false, reason: "AUTO_OPENING_DISABLED" };
  }

  const houseCompanyId = getHouseVendorCompanyId();
  if (!houseCompanyId) {
    return { placed: false, reason: "NO_HOUSE_VENDOR" };
  }

  const actor = await resolveHouseVendorBidActor(houseCompanyId);
  if (!actor) {
    return { placed: false, reason: "NO_HOUSE_ACTOR" };
  }

  const auction = await prisma.auction.findUnique({
    where: { id: auctionId },
    include: {
      loadRequirement: { select: { clientBudgetAmount: true } },
    },
  });

  if (!auction || auction.status !== "LIVE") {
    return { placed: false, reason: "AUCTION_NOT_LIVE" };
  }

  if (auction.vendorsUnlockedAt != null) {
    return { placed: false, reason: "ALREADY_UNLOCKED" };
  }

  const existingHouseBid = await prisma.bid.findFirst({
    where: {
      auctionId,
      vendorCompanyId: houseCompanyId,
      status: "ACTIVE",
    },
    select: { id: true },
  });
  if (existingHouseBid) {
    return { placed: false, reason: "OPENING_BID_EXISTS" };
  }

  const budget = auction.loadRequirement?.clientBudgetAmount;
  if (!budget) {
    return { placed: false, reason: "NO_BUDGET" };
  }

  const bidAmount = openingBidCapInr(budget).toNumber();

  try {
    const result = await submitVendorBid({
      userId: actor.userId,
      auctionId,
      vendorCompanyId: houseCompanyId,
      bidAmount,
    });

    await logAuditEvent({
      actorUserId: actor.userId,
      companyId: houseCompanyId,
      entityType: "Auction",
      entityId: auctionId,
      action: "AUTO_OPENING_BID_PLACED",
      metadata: {
        bidAmount: result.bidAmount,
        bidId: result.bidId,
        marginRate: getOpeningBidMarginRate(),
      },
    });

    return {
      placed: true,
      bidAmount: result.bidAmount,
      bidId: result.bidId,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await logAuditEvent({
      actorUserId: actor.userId,
      companyId: houseCompanyId,
      entityType: "Auction",
      entityId: auctionId,
      action: "AUTO_OPENING_BID_FAILED",
      metadata: { message },
    });
    return { placed: false, reason: "SUBMIT_FAILED" };
  }
}