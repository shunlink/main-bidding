/** Minimum INR decrease required for each new reverse-auction bid. */
export const MIN_BID_DECREMENT_INR = 100;

export const AUCTION_PUSHER_EVENTS = {
  PRICE_DROP: "price_drop",
  AUCTION_CLOSED: "auction_closed",
} as const;

export function auctionChannelName(auctionId: string): string {
  return `auction_${auctionId}`;
}

export const AUCTION_VERSION_CONFLICT_MESSAGE =
  "Price has been updated by another vendor. Please refresh and bid lower.";
