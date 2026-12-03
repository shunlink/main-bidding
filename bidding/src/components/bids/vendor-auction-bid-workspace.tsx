"use client";

import { ArrowRight, CheckCircle2, Gavel, Loader2, Send, TrendingDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { VendorAuctionCountdown } from "@/components/bids/vendor-auction-countdown";
import { VendorAuctionLevelStanding } from "@/components/bids/vendor-auction-level-standing";
import { FocusCta } from "@/components/motion/focus-attention";
import { Button } from "@/components/ui/button";
import { submitVendorAuctionBid } from "@/features/bids/api";
import { MIN_BID_DECREMENT_INR } from "@/lib/auction/constants";
import { withBasePath } from "@/lib/env";
import { formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type VendorAuctionStandingSnapshot = {
  yourStanding: { level: number; amountInr: number } | null;
  currentLowestPrice: number | null;
  auctionStatus: string;
  scheduledCloseAt?: string | null;
};

type VendorAuctionBidWorkspaceProps = {
  companyId: string;
  auctionId: string;
  initialLowestPrice: number | null;
  auctionOpeningPhase?: boolean;
  auctionScheduledCloseAt?: string | null;
  appearance?: "default" | "console";
  showStanding?: boolean;
  externalStanding?: VendorAuctionStandingSnapshot | null;
  onBidPlaced?: () => void;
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
  externalStanding = null,
  onBidPlaced,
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

  useEffect(() => {
    if (!externalStanding) return;
    setLiveLowest(externalStanding.currentLowestPrice);
    if (externalStanding.scheduledCloseAt) {
      setClosesAt(externalStanding.scheduledCloseAt);
    }
    if (externalStanding.auctionStatus === "CLOSED") {
      setAuctionClosed(true);
    }
    if (externalStanding.yourStanding) {
      setMyLatestBid(externalStanding.yourStanding.amountInr);
      setMyLevel(externalStanding.yourStanding.level);
    } else {
      setMyLevel(null);
    }
  }, [externalStanding]);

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

  const quickSuggestions = useMemo(() => {
    const base =
      auctionOpeningPhase && openingHint
        ? openingHint.suggestedMaxBidInr
        : liveLowest != null
          ? liveLowest - MIN_BID_DECREMENT_INR
          : null;
    if (base == null || base <= 0) return [];
    return [base - 1000, base - 500, base].filter((amount) => amount > 0);
  }, [auctionOpeningPhase, liveLowest, openingHint]);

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
    onBidPlaced?.();
  }

  const handleCountdownClosed = useCallback(() => {
    setAuctionClosed(true);
    onBidPlaced?.();
  }, [onBidPlaced]);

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

      {consoleUi ? (
        <div className="relative overflow-hidden bg-[linear-gradient(145deg,#0B132B,#15244A)] px-5 py-6 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_75%_at_50%_60%,rgba(250,204,21,0.12),transparent_72%)]"
          />
          <VendorAuctionCountdown
            closesAt={closesAt}
            variant="hero"
            onClosed={handleCountdownClosed}
            className="relative z-10"
          />
        </div>
      ) : null}

      <div className={cn("space-y-4", consoleUi ? "p-5" : "p-4")}>
        {!consoleUi ? (
          <VendorAuctionCountdown closesAt={closesAt} onClosed={handleCountdownClosed} />
        ) : null}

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

        {consoleUi && isLeading && !auctionClosed ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-4 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
            <div>
              <p className="font-bold text-[#0F172A]">
                You hold L1 {myLatestBid != null ? `at ${formatInr(String(myLatestBid))}` : ""}
              </p>
              <p className="mt-0.5 text-slate-600">
                Wait for competing bids before submitting a lower rate.
              </p>
            </div>
          </div>
        ) : null}

        {consoleUi && showBidForm ? (
          <p className="text-sm font-bold text-[#0F172A]">Place Your Bid</p>
        ) : null}

        {showBidForm ? (
          <form
            className="space-y-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
          >
            <label
              htmlFor="auction-vendor-price"
              className={cn(
                "block text-xs font-medium",
                consoleUi ? "sr-only" : "text-muted-foreground",
              )}
            >
              {auctionOpeningPhase
                ? "Opening freight rate"
                : liveLowest != null
                  ? `Your freight rate (must beat L1 by at least ₹${MIN_BID_DECREMENT_INR})`
                  : "Your opening freight rate"}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-base font-semibold text-slate-500">
                ₹
              </span>
              <input
                id="auction-vendor-price"
                inputMode="decimal"
                value={vendorPriceInr}
                onChange={(event) => setVendorPriceInr(event.target.value)}
                placeholder={
                  consoleUi
                    ? "Enter your bid amount"
                    : openingHint
                      ? String(openingHint.suggestedMaxBidInr)
                      : liveLowest != null
                        ? String(liveLowest - MIN_BID_DECREMENT_INR)
                        : "60000"
                }
                className={cn(
                  "h-11 w-full rounded-2xl border pl-9 pr-4 font-mono text-base font-semibold tabular-nums placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2",
                  consoleUi
                    ? "border-slate-200 bg-slate-50/70 focus-visible:border-[#FACC15] focus-visible:bg-white focus-visible:ring-[#FACC15]/25"
                    : "border-input bg-background focus-visible:border-brand focus-visible:ring-brand/20",
                )}
              />
            </div>

            {consoleUi && quickSuggestions.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {quickSuggestions.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setVendorPriceInr(String(amount))}
                    className={cn(
                      "rounded-full border px-2 py-1.5 text-center font-mono text-xs font-semibold tabular-nums transition",
                      Number(vendorPriceInr) === amount
                        ? "border-[#FACC15] bg-[#FFFBEB] text-[#0F172A]"
                        : "border-slate-200/80 bg-white text-slate-700 hover:border-[#FACC15]/60 hover:bg-slate-50",
                    )}
                  >
                    {formatInr(String(amount))}
                  </button>
                ))}
              </div>
            ) : null}

            {bidValidationMessage ? (
              <p className="text-xs text-rose-700">{bidValidationMessage}</p>
            ) : null}

            {consoleUi ? (
              <FocusCta className="w-full" highlight={!submitDisabled}>
                <Button
                  type="submit"
                  variant="brand"
                  size="lg"
                  className="w-full rounded-full bg-[#FACC15] font-bold text-[#0F172A] shadow-sm hover:bg-[#eab308]"
                  disabled={submitDisabled}
                >
                  {busy ? <Loader2 className="animate-spin" /> : null}
                  Submit Bid
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </FocusCta>
            ) : (
              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="w-full"
                disabled={submitDisabled}
              >
                {busy ? <Loader2 className="animate-spin" /> : <Send />}
                {auctionOpeningPhase
                  ? "Submit opening bid"
                  : myLatestBid != null
                    ? "Submit improved bid"
                    : "Place auction bid"}
              </Button>
            )}
          </form>
        ) : null}
      </div>
    </section>
  );
}