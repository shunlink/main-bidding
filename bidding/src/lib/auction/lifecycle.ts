import type { AuctionStatus } from "@prisma/client";

import { AppError } from "@/lib/security/errors";

export type AuctionLifecycleAction = "close";

const TRANSITIONS: Record<
  AuctionStatus,
  Partial<Record<AuctionLifecycleAction, AuctionStatus>>
> = {
  LIVE: {
    close: "CLOSED",
  },
  CLOSED: {},
};

export function nextAuctionStatusForAction(
  current: AuctionStatus,
  action: AuctionLifecycleAction,
): AuctionStatus {
  const next = TRANSITIONS[current]?.[action];
  if (!next) {
    throw new AppError(
      `Cannot ${action} an auction in ${current} status.`,
      {
        statusCode: 409,
        code: "INVALID_AUCTION_STATUS_TRANSITION",
        expose: true,
      },
    );
  }
  return next;
}

export function isAuctionAcceptingBids(status: AuctionStatus): boolean {
  return status === "LIVE";
}
