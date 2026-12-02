"use client";

import { Gavel, Loader2, Send, TrendingDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { VendorAuctionCountdown } from "@/components/bids/vendor-auction-countdown";
import { VendorAuctionLevelStanding } from "@/components/bids/vendor-auction-level-standing";
import { Button } from "@/components/ui/button";
import { submitVendorAuctionBid } from "@/features/bids/api";
import { MIN_BID_DECREMENT_INR } from "@/lib/auction/constants";
import { withBasePath } from "@/lib/env";
import { formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type VendorAuctionBidWorkspaceProps = {
  companyId: string;
  auctionId: string;
  initialLowestPrice: number | null;
  auctionOpeningPhase?: boolean;
  auctionScheduledCloseAt?: string | null;
  appearance?: "default" | "console";
  showStanding?: boolean;
};

type OpeningHint = {
  clientBudgetInr: number;
  suggestedMaxBidInr: number;
  marginRate: number;
};

export function VendorAuctionBidWorkspace({
  companyId,
  auctionId,
  initialLowestPrice,
  auctionOpeningPhase = false,
  auctionScheduledCloseAt = null,
  appearance = "default",
  showStanding = true,
}: VendorAuctionBidWorkspaceProps) {
  const consoleUi = appearance === "console";
  const [vendorPriceInr, setVendorPriceInr] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveLowest, setLiveLowest] = useState<number | null>(initialLowestPrice);
  const [myLatestBid, setMyLatestBid] = useState<number | null>(null);
  const [myLevel, setMyLevel] = useState<number | null>(null);
  const [auctionClosed, setAuctionClosed] = useState(false);
  const [openingHint, setOpeningHint] = useState<OpeningHint | null>(null);
  const [closesAt, setClosesAt] = useState<string | null>(auctionScheduledCloseAt);

  useEffect(() => {
    if (auctionScheduledCloseAt) {
      setClosesAt(auctionScheduledCloseAt);
    }
  }, [auctionScheduledCloseAt]);

  const proposedBid = Number(vendorPriceInr);

  const isLeading = myLevel === 1;

  useEffect(() => {
    if (!auctionOpeningPhase) {
      setOpeningHint(null);
      return;
    }
    const params = new URLSearchParams({ vendorCompanyId: companyId });
    void fetch(
      withBasePath(
        `/api/vendor/auctions/${encodeURIComponent(auctionId)}/opening-hint?${params}`,
      ),
      { credentials: "same-origin" },
    )
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as OpeningHint;
      })
      .then((data) => {
        if (data) {
          setOpeningHint(data);
          setVendorPriceInr(String(data.suggestedMaxBidInr));
        }
      });
  }, [auctionId, auctionOpeningPhase, companyId]);

  const onStandingUpdate = useCallback(
    (standing: {
      yourStanding: { level: number; amountInr: number } | null;
      currentLowestPrice: number | null;
      auctionStatus: string;
      scheduledCloseAt?: string | null;
    }) => {
      setLiveLowest(standing.currentLowestPrice);
      if (standing.scheduledCloseAt) {
        setClosesAt(standing.scheduledCloseAt);
      }
      if (standing.auctionStatus === "CLOSED") {
        setAuctionClosed(true);
      }
      if (standing.yourStanding) {
        setMyLatestBid(standing.yourStanding.amountInr);
        setMyLevel(standing.yourStanding.level);
      }
    },
    [],
  );

  const bidValidationMessage = useMemo(() => {
    if (!vendorPriceInr.trim()) {
      return null;
    }
    if (!Number.isFinite(proposedBid) || proposedBid <= 0) {
      return "Enter a valid positive amount.";
    }
    if (auctionOpeningPhase && openingHint) {
      if (proposedBid > openingHint.suggestedMaxBidInr) {
        return `Opening bid cannot exceed ${formatInr(String(openingHint.suggestedMaxBidInr))} (${Math.round(openingHint.marginRate * 100)}% margin on client budget).`;
      }
      return null;
    }
    if (liveLowest == null) {
      return null;
    }
    const maxAllowed = liveLowest - MIN_BID_DECREMENT_INR;
    if (proposedBid > maxAllowed) {
      return `Bid must be at least ₹${MIN_BID_DECREMENT_INR} below L1 (max ${formatInr(String(maxAllowed))}).`;
    }
    return null;
  }, [vendorPriceInr, liveLowest, proposedBid, auctionOpeningPhase, openingHint]);

  const submitDisabled =
    auctionClosed ||
    Boolean(bidValidationMessage && vendorPriceInr.trim()) ||
    !vendorPriceInr.trim() ||
    busy;

  async function handleSubmit() {
    if (submitDisabled || !Number.isFinite(proposedBid)) return;
    setBusy(true);
    setError(null);
    const result = await submitVendorAuctionBid(companyId, auctionId, proposedBid);
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMyLatestBid(proposedBid);
    setLiveLowest(Number(result.data.currentLowestPrice));
    setVendorPriceInr("");
  }

  const showBidForm = !auctionClosed && !isLeading;

  return (
    <section
      className={cn(
        "relative overflow-hidden shadow-sm",
        consoleUi
          ? "rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]"
          : "rounded-xl border border-brand/25 bg-card",
      )}
    >
      {!consoleUi ? (
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent"
        />
      ) : null}
      {!consoleUi ? (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
            <Gavel className="size-3.5 text-brand" /> Live reverse auction
          </h3>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              L1 rate
            </p>
            <p className="flex items-center justify-end gap-1 font-mono text-lg font-bold tabular-nums text-brand">
              <TrendingDown className="size-4 shrink-0" />
              {liveLowest != null ? formatInr(String(liveLowest)) : "No bids yet"}
            </p>
          </div>
        </header>
      ) : null}

      <div className={cn("space-y-4", consoleUi ? "p-5" : "p-4")}>
        {consoleUi ? (
          <div className="overflow-hidden rounded-2xl border border-[#0B132B] bg-[#0B132B] p-4 text-white">
            <p className="text-xs font-medium uppercase tracking-wide text-white/60">Auction ends in</p>
            <VendorAuctionCountdown
              closesAt={closesAt}
              onClosed={() => setAuctionClosed(true)}
              className="mt-3 border-0 bg-transparent p-0 [&_p]:text-[#FACC15] [&_p:last-child]:text-3xl"
            />
          </div>
        ) : (
          <VendorAuctionCountdown closesAt={closesAt} onClosed={() => setAuctionClosed(true)} />
        )}

        {auctionOpeningPhase && openingHint ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
            <p className="text-sm font-semibold text-foreground">Opening bid guidance</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Client budget {formatInr(String(openingHint.clientBudgetInr))} · Platform margin{" "}
              {Math.round(openingHint.marginRate * 100)}%
            </p>
            <p className="mt-2 font-mono text-lg font-bold tabular-nums text-foreground">
              Suggested max: {formatInr(String(openingHint.suggestedMaxBidInr))}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              You may bid at or below this amount. Other vendors see this load only after you submit.
            </p>
          </div>
        ) : null}

        {showStanding ? (
          <VendorAuctionLevelStanding
            auctionId={auctionId}
            vendorCompanyId={companyId}
            initialLowestPrice={initialLowestPrice}
            onStandingUpdate={onStandingUpdate}
          />
        ) : null}

        {error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {auctionClosed ? (
          <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            This auction is closed. You can no longer place bids.
          </p>
        ) : null}

        {consoleUi && showBidForm ? (
          <p className="text-sm font-semibold text-[#0F172A]">Place your bid</p>
        ) : null}

        {showBidForm ? (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
          >
            <label
              htmlFor="auction-vendor-price"
              className={cn(
                "block text-xs font-medium",
                consoleUi ? "text-slate-500" : "text-muted-foreground",
              )}
            >
              {auctionOpeningPhase
                ? "Opening freight rate"
                : liveLowest != null
                  ? `Your freight rate (must beat L1 by at least ₹${MIN_BID_DECREMENT_INR})`
                  : "Your opening freight rate"}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-lg text-muted-foreground">
                ₹
              </span>
              <input
                id="auction-vendor-price"
                inputMode="decimal"
                value={vendorPriceInr}
                onChange={(event) => setVendorPriceInr(event.target.value)}
                placeholder={
                  openingHint
                    ? String(openingHint.suggestedMaxBidInr)
                    : liveLowest != null
                      ? String(liveLowest - MIN_BID_DECREMENT_INR)
                      : "60000"
                }
                className={cn(
                  "h-11 w-full rounded-2xl border pl-10 pr-4 font-mono text-lg font-semibold tabular-nums placeholder:text-muted-foreground/40 focus-visible:outline-none focus-visible:ring-2",
                  consoleUi
                    ? "border-slate-200 bg-slate-50 focus-visible:border-[#FACC15] focus-visible:ring-[#FACC15]/25"
                    : "border-input bg-background focus-visible:border-brand focus-visible:ring-brand/20",
                )}
              />
            </div>
            {bidValidationMessage ? (
              <p className="text-xs text-muted-foreground">{bidValidationMessage}</p>
            ) : null}
            <Button
              type="submit"
              variant="brand"
              size="lg"
              className={cn(
                "w-full",
                consoleUi && "rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]",
              )}
              disabled={submitDisabled}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {consoleUi
                ? "Submit bid"
                : auctionOpeningPhase
                  ? "Submit opening bid"
                  : myLatestBid != null
                    ? "Submit improved bid"
                    : "Place auction bid"}
            </Button>
          </form>
        ) : null}
      </div>
    </section>
  );
}