"use client";

import {
  Award,
  BadgeCheck,
  Check,
  Crown,
  Handshake,
  Loader2,
  MessagesSquare,
  Send,
  Trophy,
  Truck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import {
  acceptClientOffer,
  awardRequirement,
  counterClientBid,
  fetchClientBidNegotiation,
  fetchClientBidsForRequirement,
  rejectClientBid,
} from "@/features/bids/api";
import type {
  ClientBidListItem,
  ClientBidNegotiationView,
} from "@/features/bids/types";
import { ValueHighlight } from "@/components/motion/value-highlight";
import { formatDateTime, formatInr, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const REFRESH_MS = 15_000;

/** Bid list + negotiation state for one requirement (client side). */
export function useClientBids({
  companyId,
  requirementId,
  urlBidId = null,
  onBidIdChange,
}: {
  companyId: string;
  requirementId: string;
  /** Passed by callers; unused while auction-only flow disables negotiation UI. */
  requirementStatus?: string;
  urlBidId?: string | null;
  onBidIdChange?: (bidId: string | null) => void;
}) {
  const [items, setItems] = useState<ClientBidListItem[]>([]);
  const [listLoaded, setListLoaded] = useState(false);
  const [selectedBidId, setSelectedBidId] = useState<string | null>(null);
  const [negotiation, setNegotiation] = useState<ClientBidNegotiationView | null>(null);
  const [negotiationLoading, setNegotiationLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientPriceInr, setClientPriceInr] = useState("");
  const [busy, setBusy] = useState(false);

  /** Auction-only client flow: negotiation UI is not used for published loads. */
  const showBids = false;

  const reloadList = useCallback(async () => {
    if (!showBids) return null;
    const result = await fetchClientBidsForRequirement(companyId, requirementId);
    setListLoaded(true);
    if (!result.ok) {
      setError(result.message);
      return null;
    }
    setError(null);
    setItems(result.data.items);
    return result.data.items;
  }, [companyId, requirementId, showBids]);

  const loadNegotiation = useCallback(
    async (bidId: string, { silent = false } = {}) => {
      if (!silent) {
        setNegotiationLoading(true);
        setNegotiation(null);
      }
      const result = await fetchClientBidNegotiation(companyId, bidId);
      setNegotiationLoading(false);
      if (!result.ok) {
        setError(result.message);
        return null;
      }
      setError(null);
      setNegotiation(result.data);
      return result.data;
    },
    [companyId],
  );

  const select = useCallback(
    async (bidId: string) => {
      if (bidId !== selectedBidId) {
        setSelectedBidId(bidId);
        setClientPriceInr("");
      }
      onBidIdChange?.(bidId);
      await Promise.all([reloadList(), loadNegotiation(bidId)]);
    },
    [selectedBidId, reloadList, loadNegotiation, onBidIdChange],
  );

  const restoredBidFromUrl = useRef(false);

  useEffect(() => {
    void reloadList();
    restoredBidFromUrl.current = false;
  }, [reloadList]);

  useEffect(() => {
    if (!urlBidId || !listLoaded || restoredBidFromUrl.current) return;
    if (!items.some((item) => item.bidId === urlBidId)) return;
    restoredBidFromUrl.current = true;
    void select(urlBidId);
  }, [urlBidId, listLoaded, items, select]);

  // Keep the desk live while vendors respond.
  useEffect(() => {
    if (!showBids) return;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      void reloadList();
      if (selectedBidId && !busy) void loadNegotiation(selectedBidId, { silent: true });
    };
    const id = window.setInterval(refresh, REFRESH_MS);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", refresh);
    };
  }, [showBids, reloadList, loadNegotiation, selectedBidId, busy]);

  const negotiationInSync =
    Boolean(selectedBidId) && negotiation?.bidId === selectedBidId && !negotiationLoading;
  const latestOffer = negotiationInSync ? negotiation?.offers[negotiation.offers.length - 1] : undefined;
  const agreedOtherBid = items.find((item) => item.hasAgreedOffer && item.bidId !== selectedBidId);

  async function afterMutation(bidId: string) {
    await Promise.all([reloadList(), loadNegotiation(bidId, { silent: true })]);
  }

  async function run<T>(
    action: () => Promise<{ ok: true; data: T } | { ok: false; message: string }>,
    onOk?: (data: T) => void,
  ) {
    if (!selectedBidId) return;
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      await afterMutation(selectedBidId);
      return;
    }
    onOk?.(result.data);
    void afterMutation(selectedBidId);
  }

  const counter = () =>
    latestOffer && selectedBidId && negotiationInSync
      ? run(
          () =>
            counterClientBid(companyId, selectedBidId, {
              clientPriceInr,
              expectedLatestOfferId: latestOffer.offerId,
              idempotencyKey: `client-counter-${latestOffer.offerId}-${Date.now()}`,
            }),
          (data) => {
            setNegotiation(data);
            setClientPriceInr("");
          },
        )
      : undefined;

  const accept = () =>
    latestOffer && selectedBidId && negotiationInSync
      ? run(() => acceptClientOffer(companyId, selectedBidId, latestOffer.offerId), setNegotiation)
      : undefined;

  const reject = () =>
    selectedBidId && negotiationInSync
      ? run(() => rejectClientBid(companyId, selectedBidId), setNegotiation)
      : undefined;

  const award = () =>
    selectedBidId && negotiationInSync
      ? run(() =>
          awardRequirement(companyId, requirementId, {
            bidId: selectedBidId,
            idempotencyKey: `award-${requirementId}-${selectedBidId}`,
          }),
        )
      : undefined;

  return {
    showBids,
    items,
    listLoaded,
    selectedBidId,
    negotiation: negotiationInSync ? negotiation : null,
    negotiationLoading,
    error,
    busy,
    clientPriceInr,
    setClientPriceInr,
    latestOffer,
    agreedOtherBid,
    select,
    clearSelection: () => {
      setSelectedBidId(null);
      onBidIdChange?.(null);
    },
    counter,
    accept,
    reject,
    award,
  };
}

export type ClientBidsState = ReturnType<typeof useClientBids>;

function vendorName(item: { vendor: ClientBidListItem["vendor"] }) {
  return item.vendor.tradeName ?? item.vendor.legalName;
}

/** Offers ranked by client-facing price; the cheapest live offer is crowned. */
export function BidLeaderboard({
  state,
  budgetInr,
}: {
  state: ClientBidsState;
  budgetInr?: string;
}) {
  const ranked = useMemo(
    () =>
      [...state.items].sort((a, b) => {
        const pa = a.clientPriceInr ? Number(a.clientPriceInr) : Number.POSITIVE_INFINITY;
        const pb = b.clientPriceInr ? Number(b.clientPriceInr) : Number.POSITIVE_INFINITY;
        return pa - pb;
      }),
    [state.items],
  );
  const bestId = ranked.find(
    (item) => item.clientPriceInr && !["WITHDRAWN", "REJECTED"].includes(item.offerStatus),
  )?.bidId;
  const budget = budgetInr ? Number(budgetInr) : null;

  if (!state.listLoaded) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="h-16 animate-pulse rounded-xl border border-border bg-muted/50" />
        ))}
      </div>
    );
  }

  if (ranked.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
        <span className="relative mx-auto grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
          <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-brand/20" />
          <Truck className="relative size-5" />
        </span>
        <p className="mt-4 font-semibold">Waiting for carriers</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
          Your load is live on the board. Offers appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      <AnimatePresence initial={false}>
        {ranked.map((item, idx) => {
          const selected = state.selectedBidId === item.bidId;
          const isBest = item.bidId === bestId;
          const price = item.clientPriceInr ? Number(item.clientPriceInr) : null;
          const underBudget = budget !== null && price !== null && price <= budget;
          return (
            <motion.li
              key={item.bidId}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
            >
              <button
                type="button"
                onClick={() => void state.select(item.bidId)}
                className={cn(
                  "group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all",
                  selected
                    ? "border-brand bg-brand/5 shadow-[0_0_0_3px_color-mix(in_oklab,var(--brand)_15%,transparent)]"
                    : "border-border bg-card hover:-translate-y-px hover:border-foreground/20 hover:shadow-md",
                )}
              >
                {isBest ? (
                  <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[linear-gradient(var(--brand),var(--brand-2))]" />
                ) : null}
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg text-sm font-bold",
                    isBest ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {isBest ? <Crown className="size-4" /> : idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-semibold">{vendorName(item)}</span>
                    <BadgeCheck className="size-3.5 shrink-0 text-brand" aria-label="Verified" />
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    {item.vendor.city ? <span>{item.vendor.city}</span> : null}
                    {item.vehicleCount > 0 ? <span>· {item.vehicleCount} trucks</span> : null}
                    <span>· {formatRelative(item.updatedAt)}</span>
                  </span>
                </span>
                <span className="hidden sm:block">
                  {item.hasAgreedOffer ? (
                    <StatusPill tone="success">Agreed</StatusPill>
                  ) : (
                    <StatusPill tone={toneForStatus(item.offerStatus)}>
                      {item.offerStatus === "AWAITING_CLIENT" ? "Your move" : humanizeStatus(item.offerStatus)}
                    </StatusPill>
                  )}
                </span>
                <span className="text-right">
                  <ValueHighlight
                    value={item.clientPriceInr ?? "—"}
                    className="block font-mono text-base font-semibold tabular-nums"
                  >
                    {formatInr(item.clientPriceInr)}
                  </ValueHighlight>
                  {isBest ? (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand">Best price</span>
                  ) : underBudget ? (
                    <span className="text-[10px] font-semibold text-success">Within budget</span>
                  ) : null}
                </span>
              </button>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

/** Chat-style negotiation thread with the action bar pinned to the bottom. */
export function DealRoom({
  state,
  requirementStatus,
  isCompanyAdmin = true,
  onClose,
}: {
  state: ClientBidsState;
  requirementStatus: string;
  isCompanyAdmin?: boolean;
  onClose?: () => void;
}) {
  const { negotiation, negotiationLoading, selectedBidId, agreedOtherBid, busy } = state;
  const selectedItem = state.items.find((item) => item.bidId === selectedBidId);

  if (!selectedBidId) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-sm">
          <MessagesSquare className="size-6" />
        </span>
        <p className="mt-4 font-semibold">Deal room</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick an offer from the leaderboard to negotiate, accept or award.
        </p>
      </div>
    );
  }

  const canNegotiate =
    negotiation?.offerStatus === "AWAITING_CLIENT" && !negotiation.hasAgreedOffer && !agreedOtherBid;
  const canAward = negotiation?.hasAgreedOffer && requirementStatus === "PUBLISHED" && isCompanyAdmin;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Negotiating with</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-base font-semibold">
            {selectedItem ? vendorName(selectedItem) : negotiation ? vendorName(negotiation) : "Vendor"}
            <BadgeCheck className="size-4 shrink-0 text-brand" />
          </p>
          {negotiation ? (
            <div className="mt-2">
              <StatusPill tone={toneForStatus(negotiation.offerStatus)} pulse={negotiation.offerStatus === "AWAITING_CLIENT"}>
                {negotiation.offerStatus === "AWAITING_CLIENT" ? "Waiting on you" : humanizeStatus(negotiation.offerStatus)}
              </StatusPill>
            </div>
          ) : null}
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close deal room">
            <X className="size-4" />
          </button>
        ) : null}
      </header>

      <div className="scroll-pane min-h-0 flex-1 space-y-3 bg-surface px-5 py-5">
        {negotiationLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading offer history…
          </div>
        ) : null}
        {state.error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>
        ) : null}
        {agreedOtherBid ? (
          <p className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
            You already agreed with <strong>{vendorName(agreedOtherBid)}</strong>. Award that carrier or reject their bid before agreeing with another.
          </p>
        ) : null}
        <AnimatePresence initial={false}>
          {negotiation?.offers.map((offer) => {
            const mine = offer.side === "CLIENT";
            return (
              <motion.div
                key={offer.offerId}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn("flex", mine ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 shadow-sm",
                    mine
                      ? "rounded-br-md bg-[linear-gradient(135deg,var(--brand),color-mix(in_oklab,var(--brand)_70%,var(--brand-2)))] text-brand-foreground"
                      : "rounded-bl-md border border-border bg-card",
                  )}
                >
                  <p className={cn("text-[10px] font-semibold uppercase tracking-wider", mine ? "opacity-75" : "text-muted-foreground")}>
                    {mine ? "Your counter" : "Carrier offer"} · Round {offer.sequenceNumber}
                  </p>
                  <p className="mt-1 font-mono text-xl font-semibold tabular-nums">{formatInr(offer.clientPriceInr)}</p>
                  <p className={cn("mt-1 text-[11px]", mine ? "opacity-75" : "text-muted-foreground")}>
                    {humanizeStatus(offer.status)} · {formatDateTime(offer.createdAt)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {negotiation?.hasAgreedOffer ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          >
            <Handshake className="size-5 shrink-0" />
            <span>
              Price agreed at <strong className="font-mono">{formatInr(negotiation.latestClientPriceInr)}</strong>.
              {requirementStatus === "AWARDED" ? " Load awarded." : " Award to lock it in."}
            </span>
          </motion.div>
        ) : null}
      </div>

      <footer className="space-y-3 border-t border-border bg-card px-5 py-4">
        {canNegotiate ? (
          <>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void state.counter();
              }}
            >
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">₹</span>
                <input
                  inputMode="decimal"
                  placeholder="Counter price"
                  aria-label="Counteroffer price in INR"
                  value={state.clientPriceInr}
                  onChange={(event) => state.setClientPriceInr(event.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background pl-7 pr-3 font-mono text-sm focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                />
              </div>
              <Button type="submit" disabled={busy || !state.clientPriceInr}>
                {busy ? <Loader2 className="animate-spin" /> : <Send />} Counter
              </Button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="success" disabled={busy} onClick={() => void state.accept()}>
                <Check /> Accept {formatInr(state.latestOffer?.clientPriceInr)}
              </Button>
              <Button variant="outline" disabled={busy} onClick={() => void state.reject()} className="hover:border-destructive/50 hover:text-destructive">
                <X /> Reject
              </Button>
            </div>
          </>
        ) : canAward ? (
          <Button variant="brand" size="lg" className="w-full" disabled={busy} onClick={() => void state.award()}>
            {busy ? <Loader2 className="animate-spin" /> : <Trophy />} Award load to this carrier
          </Button>
        ) : requirementStatus === "AWARDED" && negotiation?.hasAgreedOffer ? (
          <p className="flex items-center justify-center gap-2 text-sm font-medium text-success">
            <Award className="size-4" /> Awarded — handed off to operations
          </p>
        ) : (
          <p className="text-center text-xs text-muted-foreground">
            {negotiation?.offerStatus === "AWAITING_VENDOR"
              ? "Waiting for the carrier to respond to your counter."
              : "No action needed right now."}
          </p>
        )}
      </footer>
    </div>
  );
}

/** Back-compat wrapper: leaderboard + inline deal room for a single requirement. */
export function ClientRequirementBids({
  companyId,
  requirementId,
  requirementStatus,
  isCompanyAdmin,
}: {
  companyId: string;
  requirementId: string;
  requirementStatus: string;
  isCompanyAdmin: boolean;
}) {
  const state = useClientBids({ companyId, requirementId, requirementStatus });
  if (!state.showBids) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <BidLeaderboard state={state} />
      <div className="h-[480px] overflow-hidden rounded-2xl border border-border bg-card">
        <DealRoom state={state} requirementStatus={requirementStatus} isCompanyAdmin={isCompanyAdmin} />
      </div>
    </div>
  );
}
