"use client";

import { useCallback, useEffect, useState } from "react";

import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { useAuctionRealtime } from "@/hooks/useAuctionRealtime";
import { withBasePath } from "@/lib/env";
import { formatInr } from "@/lib/format";

type StandingPayload = {
  l1: { level: number; amountInr: number } | null;
  yourStanding: { level: number; amountInr: number } | null;
  currentLowestPrice: number | null;
  auctionStatus: string;
  vendorsUnlocked: boolean;
  scheduledCloseAt?: string | null;
};

type VendorAuctionLevelStandingProps = {
  auctionId: string;
  vendorCompanyId: string;
  initialLowestPrice: number | null;
  onStandingUpdate?: (standing: StandingPayload) => void;
};

export function VendorAuctionLevelStanding({
  auctionId,
  vendorCompanyId,
  initialLowestPrice,
  onStandingUpdate,
}: VendorAuctionLevelStandingProps) {
  const [standing, setStanding] = useState<StandingPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStanding = useCallback(async () => {
    const params = new URLSearchParams({ vendorCompanyId });
    const response = await fetch(
      withBasePath(
        `/api/vendor/auctions/${encodeURIComponent(auctionId)}/standing?${params}`,
      ),
      { credentials: "same-origin" },
    );
    const body = await parseJsonBody<
      StandingPayload & {
        error?: { message?: string };
      }
    >(response);
    if (!response.ok) {
      setError(messageFromApiBody(body, "Failed to load auction standing", response.status));
      return;
    }
    if (!body) {
      setError("Invalid response from auction service.");
      return;
    }
    setError(null);
    const next: StandingPayload = {
      l1: body.l1 ?? null,
      yourStanding: body.yourStanding ?? null,
      currentLowestPrice: body.currentLowestPrice ?? null,
      auctionStatus: body.auctionStatus,
      vendorsUnlocked: body.vendorsUnlocked ?? true,
      scheduledCloseAt: body.scheduledCloseAt ?? null,
    };
    setStanding(next);
    onStandingUpdate?.(next);
  }, [auctionId, vendorCompanyId, onStandingUpdate]);

  const { currentLowestPrice, isAuctionClosed } = useAuctionRealtime(
    auctionId,
    initialLowestPrice,
    {
      onPriceDrop: () => {
        void loadStanding();
      },
      onResync: () => {
        void loadStanding();
      },
    },
  );

  useEffect(() => {
    void loadStanding();
  }, [loadStanding]);

  useEffect(() => {
    if (isAuctionClosed) return;
    const interval = window.setInterval(() => {
      void loadStanding();
    }, 5_000);
    return () => window.clearInterval(interval);
  }, [isAuctionClosed, loadStanding]);

  const displayLowest =
    currentLowestPrice ??
    standing?.currentLowestPrice ??
    standing?.l1?.amountInr ??
    initialLowestPrice;

  const l1Amount = standing?.l1?.amountInr ?? displayLowest;
  const yourLevel = standing?.yourStanding?.level ?? null;
  const yourAmount = standing?.yourStanding?.amountInr ?? null;

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-brand/30 bg-brand/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            L1 — lowest bid
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-brand">
            {l1Amount != null ? formatInr(String(l1Amount)) : "—"}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Leading rate on this auction (vendor identity hidden).
          </p>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Your position
          </p>
          {yourLevel != null && yourAmount != null ? (
            <>
              <p className="mt-1 text-2xl font-bold text-foreground">
                L{yourLevel}
              </p>
              <p className="font-mono text-sm tabular-nums text-muted-foreground">
                Your bid: {formatInr(String(yourAmount))}
              </p>
              {yourLevel > 1 && l1Amount != null ? (
                <p className="mt-2 text-xs text-amber-800">
                  Bid below {formatInr(String(l1Amount))} to reach L1 and win the
                  lead.
                </p>
              ) : yourLevel === 1 ? (
                <p className="mt-2 text-xs text-success">
                  You hold L1. Wait for others to outbid before improving your rate.
                </p>
              ) : null}
            </>
          ) : (
            <>
              <p className="mt-1 text-lg font-semibold text-foreground">Not ranked yet</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {l1Amount != null
                  ? `Place a bid below ${formatInr(String(l1Amount))} to enter at L1.`
                  : "Place your opening bid to join the auction."}
              </p>
            </>
          )}
        </div>
      </div>

      {isAuctionClosed ? (
        <p className="text-xs font-medium uppercase text-destructive">Auction closed</p>
      ) : null}
    </div>
  );
}