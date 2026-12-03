"use client";

import { ArrowRight, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AuctionBidHistorySheet } from "@/components/bids/auction-bid-history-sheet";
import { useAuctionRealtime } from "@/hooks/useAuctionRealtime";
import { Button } from "@/components/ui/button";
import type { AuctionPriceDropEvent } from "@/lib/auction/events";
import { withBasePath } from "@/lib/env";
import { formatInr, formatRelative } from "@/lib/format";

type BidHistoryRow = {
  eventKey: string;
  id: string;
  bidAmount: number;
  vendorName: "You" | "Competitor";
  createdAt: string;
  occurredAt: string;
};

type VendorAuctionLiveLeaderboardProps = {
  auctionId: string;
  vendorCompanyId: string;
  initialLowestPrice: number | null;
  variant?: "table" | "activity";
  onHistoryUpdate?: (
    rows: BidHistoryRow[],
    currentLowestPrice: number | null,
    auctionClosed?: boolean,
  ) => void;
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function eventKeyFromParts(bidId: string, occurredAt: string): string {
  return `${bidId}:${occurredAt}`;
}

function mapApiEventToRow(
  event: {
    eventId: string;
    id: string;
    bidAmount: number;
    vendorName: "You" | "Competitor";
    createdAt: string;
    occurredAt: string;
  },
): BidHistoryRow {
  return {
    eventKey: event.eventId || eventKeyFromParts(event.id, event.occurredAt),
    id: event.id,
    bidAmount: event.bidAmount,
    vendorName: event.vendorName,
    createdAt: event.createdAt,
    occurredAt: event.occurredAt,
  };
}

export function VendorAuctionLiveLeaderboard({
  auctionId,
  vendorCompanyId,
  initialLowestPrice,
  variant = "table",
  onHistoryUpdate,
}: VendorAuctionLiveLeaderboardProps) {
  const [bidHistory, setBidHistory] = useState<BidHistoryRow[]>([]);
  const [ownBidIds, setOwnBidIds] = useState<Set<string>>(() => new Set());
  const ownBidIdsRef = useRef(ownBidIds);
  ownBidIdsRef.current = ownBidIds;
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historySheetOpen, setHistorySheetOpen] = useState(false);

  const prependEvent = useCallback((payload: AuctionPriceDropEvent) => {
    const occurredAt = payload.occurredAt ?? payload.createdAt;
    const eventKey = eventKeyFromParts(payload.id, occurredAt);
    setBidHistory((previous) => {
      if (previous.some((item) => item.eventKey === eventKey)) {
        return previous;
      }
      const row: BidHistoryRow = {
        eventKey,
        id: payload.id,
        bidAmount: payload.bidAmount,
        vendorName: ownBidIdsRef.current.has(payload.id) ? "You" : "Competitor",
        createdAt: payload.createdAt,
        occurredAt,
      };
      return [row, ...previous];
    });
  }, []);

  const onPriceDrop = useCallback(
    (payload: AuctionPriceDropEvent) => {
      prependEvent(payload);
    },
    [prependEvent],
  );

  const loadHistory = useCallback(async () => {
    const params = new URLSearchParams({ vendorCompanyId });
    const response = await fetch(
      withBasePath(
        `/api/vendor/auctions/${encodeURIComponent(auctionId)}/bids?${params}`,
      ),
      { credentials: "same-origin" },
    );
    const body = (await response.json()) as {
      bids?: Array<{
        id: string;
        bidAmount: number;
        vendorName: "You" | "Competitor";
        createdAt: string;
      }>;
      recentEvents?: Array<{
        eventId: string;
        id: string;
        bidAmount: number;
        vendorName: "You" | "Competitor";
        createdAt: string;
        occurredAt: string;
      }>;
      currentLowestPrice?: number | null;
      auctionStatus?: string;
      error?: { message?: string };
    };
    if (!response.ok) {
      setHistoryError(body.error?.message ?? "Failed to load bid history");
      return;
    }
    setHistoryError(null);
    const standing = body.bids ?? [];
    setOwnBidIds(
      new Set(standing.filter((bid) => bid.vendorName === "You").map((bid) => bid.id)),
    );

    const events = (body.recentEvents ?? []).map(mapApiEventToRow);
    if (events.length > 0) {
      setBidHistory(events);
    } else {
      setBidHistory(
        standing.map((bid) => ({
          eventKey: eventKeyFromParts(bid.id, bid.createdAt),
          id: bid.id,
          bidAmount: bid.bidAmount,
          vendorName: bid.vendorName,
          createdAt: bid.createdAt,
          occurredAt: bid.createdAt,
        })),
      );
    }

    const lowest =
      body.currentLowestPrice ??
      (standing.length > 0
        ? standing.reduce((min, row) => {
            const value = Number(row.bidAmount);
            if (!Number.isFinite(value)) return min;
            return min == null || value < min ? value : min;
          }, null as number | null)
        : null);

    const rowsForParent =
      events.length > 0
        ? events
        : standing.map((bid) => ({
            eventKey: eventKeyFromParts(bid.id, bid.createdAt),
            id: bid.id,
            bidAmount: bid.bidAmount,
            vendorName: bid.vendorName,
            createdAt: bid.createdAt,
            occurredAt: bid.createdAt,
          }));

    const closed = body.auctionStatus === "CLOSED";
    onHistoryUpdate?.(rowsForParent, lowest, closed);
  }, [auctionId, vendorCompanyId, onHistoryUpdate]);

  const { currentLowestPrice, isAuctionClosed } = useAuctionRealtime(auctionId, initialLowestPrice, {
    onPriceDrop,
    onResync: () => {
      void loadHistory();
    },
  });

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (isAuctionClosed) {
      void loadHistory();
      return;
    }
    const interval = window.setInterval(() => {
      void loadHistory();
    }, 5_000);
    return () => window.clearInterval(interval);
  }, [isAuctionClosed, loadHistory]);

  const displayLowest = currentLowestPrice ?? initialLowestPrice;

  const lowestBidAmount = useMemo(() => {
    if (bidHistory.length === 0) return displayLowest;
    return bidHistory.reduce((min, row) => {
      const value = Number(row.bidAmount);
      if (!Number.isFinite(value)) return min;
      return min == null || value < min ? value : min;
    }, displayLowest);
  }, [bidHistory, displayLowest]);

  const recentBids = bidHistory.slice(0, 5);

  if (variant === "activity") {
    const activityRows = bidHistory.slice(0, 3);
    return (
      <section className="overflow-hidden rounded-3xl bg-[linear-gradient(145deg,#0B132B,#132146)] p-5 text-white shadow-[0_18px_45px_-28px_rgba(11,19,43,0.75)]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
            <Zap className="size-4 text-[#FACC15]" aria-hidden />
            Live Bid Activity ({bidHistory.length})
          </h3>
          {bidHistory.length > 0 ? (
            <button
              type="button"
              onClick={() => setHistorySheetOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 transition hover:text-[#FACC15]"
            >
              View All <ArrowRight className="size-3" aria-hidden />
            </button>
          ) : null}
        </div>

        {historyError ? (
          <p className="mt-3 text-xs text-rose-300">{historyError}</p>
        ) : activityRows.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No bids recorded yet.</p>
        ) : (
          <ul className="mt-3.5 space-y-2.5">
            {activityRows.map((row) => {
              const isLowest = lowestBidAmount != null && row.bidAmount === lowestBidAmount;
              const rel = formatRelative(row.occurredAt);
              return (
                <li
                  key={row.eventKey}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={
                        isLowest
                          ? "size-2 shrink-0 rounded-full bg-[#FACC15]"
                          : "size-2 shrink-0 rounded-full bg-slate-400"
                      }
                    />
                    <span className="truncate font-semibold text-slate-200">
                      {isLowest ? "L1" : row.vendorName}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      {formatInr(String(row.bidAmount))}
                    </span>
                  </div>
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {rel || formatTime(row.occurredAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <AuctionBidHistorySheet
          open={historySheetOpen}
          onOpenChange={setHistorySheetOpen}
          rows={bidHistory}
        />
      </section>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Live bid queue
        </h4>
        <div className="flex items-center gap-2">
          {displayLowest != null ? (
            <span className="font-mono text-xs tabular-nums text-brand">
              Floor {formatInr(String(displayLowest))}
            </span>
          ) : null}
          {isAuctionClosed ? (
            <span className="text-[10px] font-medium uppercase text-destructive">Closed</span>
          ) : null}
        </div>
      </div>
      {historyError ? (
        <p className="text-sm text-destructive">{historyError}</p>
      ) : null}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[280px] text-left text-sm">
          <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-3 py-2 font-medium">Vendor</th>
              <th className="px-3 py-2 font-medium">Bid amount</th>
            </tr>
          </thead>
          <tbody>
            {recentBids.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-center text-xs text-muted-foreground">
                  No bids yet.
                </td>
              </tr>
            ) : (
              recentBids.map((row) => {
                const isLowest =
                  lowestBidAmount != null && row.bidAmount === lowestBidAmount;
                return (
                  <tr
                    key={row.eventKey}
                    className={
                      isLowest
                        ? "bg-success/10 font-medium"
                        : "border-t border-border"
                    }
                  >
                    <td className="px-3 py-2 tabular-nums text-xs">
                      {formatTime(row.occurredAt)}
                    </td>
                    <td className="px-3 py-2 text-xs">{row.vendorName}</td>
                    <td className="px-3 py-2 font-mono text-xs tabular-nums">
                      {formatInr(String(row.bidAmount))}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {bidHistory.length > 5 ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs"
          onClick={() => setHistorySheetOpen(true)}
        >
          View all ({bidHistory.length})
        </Button>
      ) : null}

      <AuctionBidHistorySheet
        open={historySheetOpen}
        onOpenChange={setHistorySheetOpen}
        rows={bidHistory}
      />
    </div>
  );
}
