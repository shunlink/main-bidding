import {
  AUCTION_PUSHER_EVENTS,
  auctionChannelName,
} from "@/lib/auction/constants";
import { getPusherServer } from "@/lib/pusher/server";

function triggerAuctionEvent(
  auctionId: string,
  event: string,
  payload: Record<string, unknown>,
): void {
  const pusher = getPusherServer();
  if (!pusher) {
    console.warn(
      `[auction-events] Pusher not configured; skipped ${event} for ${auctionId}`,
    );
    return;
  }

  void pusher
    .trigger(auctionChannelName(auctionId), event, payload)
    .catch((error: unknown) => {
      console.error(
        `[auction-events] Failed to publish ${event} for ${auctionId}`,
        error,
      );
    });
}

/** Canonical bid row shape for Pusher and bid-history GET APIs. */
export type AuctionBidBroadcastPayload = {
  /** Bid row id (stable per vendor per auction). */
  id: string;
  /** Unique id for this price-drop event (auctionBidEvent row). */
  eventId?: string;
  bidAmount: number;
  vendorName: string;
  vendorCompanyId?: string;
  createdAt: string;
  /** When the amount was last submitted (rebid); defaults to createdAt when omitted. */
  occurredAt?: string;
};

/** Client-side Pusher handler payload (auctionId inferred from channel when omitted). */
export type AuctionPriceDropEvent = AuctionBidBroadcastPayload & {
  auctionId?: string;
  occurredAt: string;
};

export function publishAuctionPriceDrop(
  auctionId: string,
  payload: AuctionBidBroadcastPayload,
): void {
  triggerAuctionEvent(auctionId, AUCTION_PUSHER_EVENTS.PRICE_DROP, {
    ...payload,
    occurredAt: payload.occurredAt ?? payload.createdAt,
  });
}

export function publishAuctionClosed(auctionId: string): void {
  triggerAuctionEvent(auctionId, AUCTION_PUSHER_EVENTS.AUCTION_CLOSED, {});
}

export { resetPusherServerCacheForTests } from "@/lib/pusher/server";
