import type { Prisma } from "@prisma/client";
import Decimal from "decimal.js";

import { AUCTION_VERSION_CONFLICT_MESSAGE } from "@/lib/auction/constants";
import { AppError } from "@/lib/security/errors";

type Tx = Prisma.TransactionClient;

export function assertBidBeatsCurrentLowest(input: {
  bidAmount: Decimal;
  currentLowestPrice: Decimal | null;
  minDecrementInr: number;
}): void {
  if (input.currentLowestPrice === null) {
    return;
  }

  const maxAllowed = input.currentLowestPrice.minus(input.minDecrementInr);
  if (input.bidAmount.gt(maxAllowed)) {
    throw new AppError(
      `Your bid must be at least ${input.minDecrementInr} INR lower than the current lowest price (${input.currentLowestPrice.toFixed(2)} INR).`,
      {
        statusCode: 409,
        code: "BID_NOT_LOW_ENOUGH",
        expose: true,
      },
    );
  }
}

export async function updateAuctionLowestPriceWithLock(input: {
  tx: Tx;
  auctionId: string;
  expectedVersion: number;
  bidAmount: Decimal;
}): Promise<{ version: number }> {
  const updated = await input.tx.auction.updateMany({
    where: {
      id: input.auctionId,
      status: "LIVE",
      version: input.expectedVersion,
    },
    data: {
      currentLowestPrice: input.bidAmount,
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    throw new AppError(AUCTION_VERSION_CONFLICT_MESSAGE, {
      statusCode: 409,
      code: "AUCTION_VERSION_CONFLICT",
      expose: true,
    });
  }

  return { version: input.expectedVersion + 1 };
}
