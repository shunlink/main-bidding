"use client";

import Pusher from "pusher-js";
import { useEffect, useRef, useState } from "react";

import type { AuctionPriceDropEvent } from "@/lib/auction/events";
import {
  AUCTION_PUSHER_EVENTS,
  auctionChannelName,
} from "@/lib/auction/constants";
import { normalizePusherCluster } from "@/lib/env";

type PriceDropPayload = Partial<AuctionPriceDropEvent>;

export function useAuctionRealtime(
  auctionId: string,
  initialLowestPrice: number | null,
  options?: {
    onPriceDrop?: (payload: AuctionPriceDropEvent) => void;
    onResync?: () => void;
  },
) {
  const [currentLowestPrice, setCurrentLowestPrice] = useState<number | null>(
    initialLowestPrice,
  );
  const [isAuctionClosed, setIsAuctionClosed] = useState(false);
  const onPriceDropRef = useRef(options?.onPriceDrop);
  const onResyncRef = useRef(options?.onResync);
  onPriceDropRef.current = options?.onPriceDrop;
  onResyncRef.current = options?.onResync;

  useEffect(() => {
    setCurrentLowestPrice(initialLowestPrice);
  }, [initialLowestPrice]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY?.trim();
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER
      ? normalizePusherCluster(process.env.NEXT_PUBLIC_PUSHER_CLUSTER)
      : null;

    if (!key || !cluster) {
      console.warn(
        "[useAuctionRealtime] NEXT_PUBLIC_PUSHER_KEY or NEXT_PUBLIC_PUSHER_CLUSTER is missing",
      );
      return;
    }

    const pusher = new Pusher(key, {
      cluster,
    });

    const onConnected = () => {
      onResyncRef.current?.();
    };
    pusher.connection.bind("connected", onConnected);

    const channelName = auctionChannelName(auctionId);
    const channel = pusher.subscribe(channelName);

    const onPriceDrop = (payload: PriceDropPayload) => {
      if (typeof payload.bidAmount === "number") {
        setCurrentLowestPrice(payload.bidAmount);
      }

      if (
        typeof payload.id === "string" &&
        typeof payload.bidAmount === "number" &&
        typeof payload.vendorName === "string"
      ) {
        const createdAt =
          typeof payload.createdAt === "string" ? payload.createdAt : "";
        const occurredAt =
          typeof payload.occurredAt === "string"
            ? payload.occurredAt
            : createdAt;
        if (!occurredAt) {
          return;
        }
        onPriceDropRef.current?.({
          id: payload.id,
          auctionId: payload.auctionId ?? auctionId,
          bidAmount: payload.bidAmount,
          vendorName: payload.vendorName,
          createdAt,
          occurredAt,
        });
      }
    };

    const onAuctionClosed = () => {
      setIsAuctionClosed(true);
    };

    channel.bind(AUCTION_PUSHER_EVENTS.PRICE_DROP, onPriceDrop);
    channel.bind(AUCTION_PUSHER_EVENTS.AUCTION_CLOSED, onAuctionClosed);

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        onResyncRef.current?.();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      pusher.connection.unbind("connected", onConnected);
      channel.unbind(AUCTION_PUSHER_EVENTS.PRICE_DROP, onPriceDrop);
      channel.unbind(AUCTION_PUSHER_EVENTS.AUCTION_CLOSED, onAuctionClosed);
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [auctionId]);

  return { currentLowestPrice, isAuctionClosed };
}
