import type { Auction } from "@prisma/client";

import { AppError } from "@/lib/security/errors";

export const MIN_BID_DURATION_HOURS = 2;
export const PICKUP_CLOSE_BUFFER_HOURS = 1;
export const MIN_EFFECTIVE_BID_HOURS =
  MIN_BID_DURATION_HOURS - PICKUP_CLOSE_BUFFER_HOURS;

const MS_PER_HOUR = 60 * 60 * 1000;

function parsePickupMs(pickupAtIso: string): number {
  const ms = Date.parse(pickupAtIso);
  if (Number.isNaN(ms)) {
    throw new AppError("Pickup date and time is invalid.", {
      statusCode: 422,
      code: "INVALID_PICKUP_AT",
      expose: true,
    });
  }
  return ms;
}

export function assertValidBidDurationHours(bidDurationHours: number): void {
  if (
    !Number.isFinite(bidDurationHours) ||
    bidDurationHours < MIN_BID_DURATION_HOURS
  ) {
    throw new AppError(
      `Bid window must be at least ${MIN_BID_DURATION_HOURS} hours.`,
      {
        statusCode: 422,
        code: "BID_DURATION_TOO_SHORT",
        expose: true,
      },
    );
  }
}

export function computeEffectiveBidDurationHours(bidDurationHours: number): number {
  assertValidBidDurationHours(bidDurationHours);
  return Math.max(
    MIN_EFFECTIVE_BID_HOURS,
    bidDurationHours - PICKUP_CLOSE_BUFFER_HOURS,
  );
}

export function computeScheduledCloseAt(input: {
  startedAt: Date;
  bidDurationHours: number;
  pickupAtIso: string;
}): Date {
  const effectiveBidHours = computeEffectiveBidDurationHours(input.bidDurationHours);
  const pickupMs = parsePickupMs(input.pickupAtIso);
  const pickupCapMs = pickupMs - PICKUP_CLOSE_BUFFER_HOURS * MS_PER_HOUR;
  const durationEndMs = input.startedAt.getTime() + effectiveBidHours * MS_PER_HOUR;
  return new Date(Math.min(durationEndMs, pickupCapMs));
}

export function assertCanStartAuction(input: {
  startedAt: Date;
  bidDurationHours: number;
  pickupAtIso: string;
}): { scheduledCloseAt: Date } {
  assertValidBidDurationHours(input.bidDurationHours);
  const pickupMs = parsePickupMs(input.pickupAtIso);
  const pickupCapMs = pickupMs - PICKUP_CLOSE_BUFFER_HOURS * MS_PER_HOUR;
  const nowMs = input.startedAt.getTime();

  if (pickupCapMs <= nowMs) {
    throw new AppError(
      "Pickup is too soon — bidding must end at least 1 hour before pickup.",
      {
        statusCode: 422,
        code: "PICKUP_TOO_SOON",
        expose: true,
      },
    );
  }

  const scheduledCloseAt = computeScheduledCloseAt(input);
  const remainingMs = scheduledCloseAt.getTime() - nowMs;

  if (remainingMs < MIN_EFFECTIVE_BID_HOURS * MS_PER_HOUR) {
    throw new AppError(
      `Not enough time for the minimum ${MIN_EFFECTIVE_BID_HOURS}-hour bid window before pickup. Shorten the arrange-pickup window or move pickup later.`,
      {
        statusCode: 422,
        code: "BID_WINDOW_TOO_SHORT",
        expose: true,
      },
    );
  }

  return { scheduledCloseAt };
}

type AuctionCloseCheck = Pick<Auction, "status" | "scheduledCloseAt">;

export function isAuctionBiddingOpen(
  auction: AuctionCloseCheck,
  now: Date = new Date(),
): boolean {
  if (auction.status !== "LIVE") {
    return false;
  }
  if (!auction.scheduledCloseAt) {
    return true;
  }
  return now.getTime() < auction.scheduledCloseAt.getTime();
}

export function isAuctionPastClose(
  auction: AuctionCloseCheck,
  now: Date = new Date(),
): boolean {
  return (
    auction.status === "LIVE" &&
    auction.scheduledCloseAt !== null &&
    now.getTime() >= auction.scheduledCloseAt.getTime()
  );
}

export function remainingBidMs(
  scheduledCloseAt: Date | null | undefined,
  now: Date = new Date(),
): number | null {
  if (!scheduledCloseAt) return null;
  return Math.max(0, scheduledCloseAt.getTime() - now.getTime());
}
