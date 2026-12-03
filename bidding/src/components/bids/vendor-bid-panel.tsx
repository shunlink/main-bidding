"use client";

import { Check, Gavel, Handshake, Loader2, Send, Trophy, Undo2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { VendorAuctionBidWorkspace } from "@/components/bids/vendor-auction-bid-workspace";
import { Button } from "@/components/ui/button";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import {
  acceptVendorOffer,
  counterVendorBid,
  fetchVendorBidForRequirement,
  submitVendorBid,
  withdrawVendorBid,
} from "@/features/bids/api";
import type { VendorBidNegotiationView } from "@/features/bids/types";
import { linkPath } from "@/lib/env";
import { transitionListItem } from "@/components/motion/tokens";
import { ValueHighlight } from "@/components/motion/value-highlight";
import { formatDateTime, formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type VendorBidPanelProps = {
  companyId: string;
  requirementId: string;
  auctionId?: string | null;
  auctionCurrentLowestPrice?: number | null;
  auctionOpeningPhase?: boolean;
  auctionScheduledCloseAt?: string | null;
  appearance?: "default" | "console";
  showStanding?: boolean;
  externalStanding?: {
    yourStanding: { level: number; amountInr: number } | null;
    currentLowestPrice: number | null;
    auctionStatus: string;
    scheduledCloseAt?: string | null;
  } | null;
  onBidPlaced?: () => void;
};

const ADJUSTMENTS = [-0.03, -0.02, -0.01] as const;

export function VendorBidPanel({
  companyId,
  requirementId,
  auctionId,
  auctionCurrentLowestPrice = null,
  auctionOpeningPhase = false,
  auctionScheduledCloseAt = null,
  appearance = "default",
  showStanding = true,
  externalStanding = null,
  onBidPlaced,
}: VendorBidPanelProps) {
  if (auctionId) {
    return (
      <VendorAuctionBidWorkspace
        companyId={companyId}
        auctionId={auctionId}
        initialLowestPrice={auctionCurrentLowestPrice}
        auctionOpeningPhase={auctionOpeningPhase}
        auctionScheduledCloseAt={auctionScheduledCloseAt}
        appearance={appearance}
        showStanding={showStanding}
        externalStanding={externalStanding}
        onBidPlaced={onBidPlaced}
      />
    );
  }

  return (
    <VendorNegotiationBidPanel companyId={companyId} requirementId={requirementId} />
  );
}

function VendorNegotiationBidPanel({
  companyId,
  requirementId,
}: {
  companyId: string;
  requirementId: string;
}) {
  const [bid, setBid] = useState<VendorBidNegotiationView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [vendorPriceInr, setVendorPriceInr] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    const result = await fetchVendorBidForRequirement(companyId, requirementId);
    if (!result.ok) {
      setError(result.message);
      setBid(null);
    } else {
      setError(null);
      setBid(result.data);
    }
    setLoading(false);
  }, [companyId, requirementId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    const refresh = () => void reload();
    window.addEventListener("focus", refresh);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(refresh, 12_000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [reload]);

  const latestOffer = bid?.offers[bid.offers.length - 1];

  async function mutate(
    action: () => Promise<{ ok: true; data: VendorBidNegotiationView } | { ok: false; message: string }>,
  ) {
    setBusy(true);
    setError(null);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setBid(result.data);
    setVendorPriceInr("");
    void reload();
  }

  const handleSubmit = () =>
    mutate(() =>
      submitVendorBid(companyId, requirementId, {
        vendorPriceInr,
        idempotencyKey: `submit-${requirementId}-${Date.now()}`,
      }),
    );

  const handleWithdraw = () => (bid ? mutate(() => withdrawVendorBid(companyId, bid.bidId)) : undefined);

  const handleCounter = () =>
    bid && latestOffer
      ? mutate(() =>
          counterVendorBid(companyId, bid.bidId, {
            vendorPriceInr,
            expectedLatestOfferId: latestOffer.offerId,
            idempotencyKey: `counter-${latestOffer.offerId}-${Date.now()}`,
          }),
        )
      : undefined;

  const handleAccept = () =>
    bid && latestOffer ? mutate(() => acceptVendorOffer(companyId, bid.bidId, latestOffer.offerId)) : undefined;

  if (loading && !bid) {
    return <div className="h-48 animate-pulse rounded-2xl border border-border bg-card" />;
  }

  const canRespond = bid?.offerStatus === "AWAITING_VENDOR" && !bid.hasAgreedOffer;
  const base = latestOffer ? Number(latestOffer.vendorPriceInr) : null;
  const isAwarded =
    bid?.offerStatus === "AWARDED" || bid?.bidStatus === "ACCEPTED";

  if (isAwarded && bid) {
    return (
      <section className="rounded-2xl border border-success/30 bg-success/10 p-5 text-sm text-success">
        <p className="flex items-center gap-2 font-semibold">
          <Trophy className="size-5" /> You won this load
        </p>
        <p className="mt-2 text-success/90">
          Agreed rate {formatInr(bid.latestVendorPriceInr)}. Track placement and upload POD from assigned trips.
        </p>
        <Link
          href={linkPath(`/vendor/trips?companyId=${encodeURIComponent(companyId)}`)}
          className="mt-4 inline-flex rounded-lg bg-success px-4 py-2 text-sm font-semibold text-success-foreground"
        >
          Assigned trips
        </Link>
        <ol className="relative mt-4 space-y-2 border-l border-dashed border-success/40 pl-4">
          {bid.offers.map((offer) => (
            <li key={offer.offerId} className="text-xs text-success/80">
              R{offer.sequenceNumber} · {formatInr(offer.vendorPriceInr)} · {formatDateTime(offer.createdAt)}
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-brand/25 bg-card shadow-[0_20px_50px_-30px_var(--brand)]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider">
          <Gavel className="size-4 text-brand" /> Bid ticket
        </h3>
        {bid ? (
          bid.hasAgreedOffer ? (
            <StatusPill tone="success">Agreed</StatusPill>
          ) : (
            <StatusPill tone={toneForStatus(bid.offerStatus)} pulse={canRespond}>
              {canRespond ? "Your move" : humanizeStatus(bid.offerStatus)}
            </StatusPill>
          )
        ) : (
          <StatusPill tone="muted">No bid yet</StatusPill>
        )}
      </header>

      <div className="space-y-4 p-5">
        {error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        ) : null}

        {!bid ? (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void handleSubmit();
            }}
          >
            <label htmlFor="vendor-price" className="block text-xs font-medium text-muted-foreground">
              Your freight rate for this load
            </label>
            <PriceInput id="vendor-price" value={vendorPriceInr} onChange={setVendorPriceInr} />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Quote your base rate. The shipper sees a price that includes ShunLink&apos;s published platform margin.
            </p>
            <Button type="submit" variant="brand" size="lg" className="w-full" disabled={busy || !vendorPriceInr}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />} Place bid
            </Button>
          </form>
        ) : (
          <>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Current rate</p>
                <ValueHighlight
                  value={bid.latestVendorPriceInr ?? "—"}
                  className="font-mono text-3xl font-semibold tabular-nums text-brand"
                >
                  {formatInr(bid.latestVendorPriceInr)}
                </ValueHighlight>
              </div>
              <p className="text-right text-xs text-muted-foreground">
                {bid.offers.length} round{bid.offers.length === 1 ? "" : "s"}
              </p>
            </div>

            <ol className="relative space-y-2 border-l border-dashed border-border pl-4">
              <AnimatePresence initial={false}>
                {bid.offers.map((offer) => {
                  const mine = offer.side === "VENDOR";
                  return (
                    <motion.li
                      key={offer.offerId}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={transitionListItem}
                      className="relative"
                    >
                      <span
                        className={cn(
                          "absolute -left-[21px] top-3 size-2.5 rounded-full ring-4 ring-card",
                          mine ? "bg-brand" : "bg-foreground/60",
                        )}
                      />
                      <div className={cn("flex items-center justify-between rounded-lg px-3 py-2 text-sm", mine ? "bg-brand/10" : "bg-muted")}>
                        <span>
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {mine ? "You" : "Shipper counter"} · R{offer.sequenceNumber}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {humanizeStatus(offer.status)} · {formatDateTime(offer.createdAt)}
                          </span>
                        </span>
                        <ValueHighlight
                          value={offer.vendorPriceInr ?? "—"}
                          className="font-mono font-semibold tabular-nums"
                        >
                          {formatInr(offer.vendorPriceInr)}
                        </ValueHighlight>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ol>

            {bid.hasAgreedOffer ? (
              <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
                <Handshake className="size-5 shrink-0" /> Price agreed. Waiting for the shipper to award.
              </div>
            ) : null}

            {canRespond ? (
              <form
                className="space-y-3 rounded-xl border border-border bg-surface p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleCounter();
                }}
              >
                <p className="text-xs font-medium">The shipper countered at {formatInr(latestOffer?.vendorPriceInr)}.</p>
                <PriceInput value={vendorPriceInr} onChange={setVendorPriceInr} placeholder="Your counter" />
                {base ? (
                  <div className="flex flex-wrap gap-1.5">
                    {ADJUSTMENTS.map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setVendorPriceInr(String(Math.round(base * (1 - pct))))}
                        className="rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px] text-muted-foreground transition hover:border-brand/50 hover:text-foreground"
                      >
                        +{Math.abs(pct * 100)}%
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <Button type="submit" disabled={busy || !vendorPriceInr}>
                    {busy ? <Loader2 className="animate-spin" /> : <Send />} Counter
                  </Button>
                  <Button type="button" variant="success" disabled={busy} onClick={() => void handleAccept()}>
                    <Check /> Accept
                  </Button>
                </div>
              </form>
            ) : null}

            {bid.bidStatus === "ACTIVE" && !bid.hasAgreedOffer ? (
              <Button variant="ghost" size="sm" className="w-full hover:text-destructive" disabled={busy} onClick={() => void handleWithdraw()}>
                <Undo2 /> Withdraw bid
              </Button>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

function PriceInput({
  id,
  value,
  onChange,
  placeholder = "60000",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-lg text-muted-foreground">₹</span>
      <input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Freight price in INR"
        className="h-14 w-full rounded-xl border border-input bg-background pl-10 pr-4 font-mono text-2xl font-semibold tabular-nums placeholder:text-muted-foreground/40 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
      />
    </div>
  );
}
