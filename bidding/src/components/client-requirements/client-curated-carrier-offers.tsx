"use client";

import { ArrowRight, Loader2, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  CARRIER_AWARD_TERMS,
  CARRIER_PENALTY_CHECKBOX_LABEL,
} from "@/components/client-requirements/carrier-award-terms";
import { FocusCta } from "@/components/motion/focus-attention";
import { staggerDelay, transitionEntrance } from "@/components/motion/tokens";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { withBasePath } from "@/lib/env";
import { formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type CuratedQuote = {
  id: string;
  clientPriceInr: string;
};

type Props = {
  requirementId: string;
  onAwarded?: () => void;
  layout?: "inline" | "desk";
};

function parsePriceInr(value: string): number {
  const n = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
}

export function ClientCuratedCarrierOffers({
  requirementId,
  onAwarded,
  layout = "inline",
}: Props) {
  const reduceMotion = useReducedMotion();
  const [quotes, setQuotes] = useState<CuratedQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [penaltyAccepted, setPenaltyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        withBasePath(`/api/client/requirements/${encodeURIComponent(requirementId)}/curated-quotes`),
        { credentials: "same-origin" },
      );
      const body = (await response.json()) as {
        quotes?: CuratedQuote[];
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(
          (body as { error?: { message?: string } }).error?.message ??
            "Could not load carrier rates",
        );
      }
      setQuotes(body.quotes ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Load failed");
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  }, [requirementId]);

  useEffect(() => {
    void loadQuotes();
  }, [loadQuotes]);

  const sortedQuotes = useMemo(
    () =>
      [...quotes].sort(
        (a, b) => parsePriceInr(a.clientPriceInr) - parsePriceInr(b.clientPriceInr),
      ),
    [quotes],
  );

  const lowestPrice = sortedQuotes.length
    ? parsePriceInr(sortedQuotes[0].clientPriceInr)
    : null;

  function openAwardDialog(quoteId: string) {
    setSelectedQuoteId(quoteId);
    setPenaltyAccepted(false);
    setDialogOpen(true);
  }

  async function confirmAward() {
    if (!selectedQuoteId || !penaltyAccepted) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(
        withBasePath(`/api/client/requirements/${encodeURIComponent(requirementId)}/award-curated`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quoteId: selectedQuoteId,
            penaltyAccepted: true,
          }),
        },
      );
      const payload = (await response.json()) as {
        error?: { message?: string };
        indentNumber?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Could not complete award");
      }
      setDialogOpen(false);
      onAwarded?.();
    } catch (awardError) {
      setError(
        awardError instanceof Error ? awardError.message : "Award failed",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isDesk = layout === "desk";
  const sectionClass = isDesk
    ? "space-y-5"
    : "mt-8 border-t border-border pt-6";

  if (loading) {
    return (
      <div className={cn("space-y-4", !isDesk && "mt-6")}>
        <div className="h-6 w-48 animate-pulse rounded-full bg-slate-100" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-3xl border border-slate-200/70 bg-slate-50/80" />
          <div className="h-44 animate-pulse rounded-3xl border border-slate-200/70 bg-slate-50/80" />
        </div>
      </div>
    );
  }

  if (error && quotes.length === 0) {
    return (
      <p
        className={cn(
          "rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800",
          !isDesk && "mt-6",
        )}
        role="alert"
      >
        {error}
      </p>
    );
  }

  if (quotes.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-2 rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center",
          !isDesk && "mt-6",
        )}
      >
        <span className="grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <Truck className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-[#0F172A]">Carrier rates are being prepared</p>
        <p className="max-w-md text-xs text-slate-500">
          Operations is reviewing auction quotes. Verified all-in offers will appear here shortly.
        </p>
      </div>
    );
  }

  return (
    <section className={sectionClass}>
      <div
        className={cn(
          isDesk && "sticky top-0 z-[1] -mx-1 border-b border-slate-100 bg-white/95 px-1 pb-4 backdrop-blur-sm",
        )}
      >
        <RatesSectionHeader
          isDesk={isDesk}
          quoteCount={sortedQuotes.length}
          lowestInr={sortedQuotes[0]?.clientPriceInr}
        />
      </div>

      {error ? (
        <p
          className="mb-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <ul
        className={cn(
          "gap-4",
          isDesk
            ? "flex snap-x snap-mandatory overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:snap-none"
            : "grid",
        )}
      >
        {sortedQuotes.map((quote, index) => {
          const price = parsePriceInr(quote.clientPriceInr);
          const isBest =
            lowestPrice !== null && price === lowestPrice && sortedQuotes.length > 1;
          const motionProps = reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 10 },
                animate: { opacity: 1, y: 0 },
                transition: { ...transitionEntrance, delay: staggerDelay(index) },
              };
          const ctaButton = (
            <Button
              type="button"
              variant="brand"
              size="sm"
              className={cn(
                "rounded-full bg-[#FACC15] px-5 font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#eab308]",
                isDesk ? "w-full py-2.5" : "",
              )}
              onClick={() => openAwardDialog(quote.id)}
            >
              Select &amp; award
              <ArrowRight className="size-3.5" aria-hidden />
            </Button>
          );

          return (
            <motion.li
              key={quote.id}
              {...motionProps}
              className={cn(
                "relative flex shrink-0 snap-start flex-col justify-between gap-4 rounded-3xl border bg-white p-5 transition duration-200 hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none",
                isDesk ? "min-w-[min(100%,290px)] md:min-w-0" : "flex-wrap sm:flex-row sm:items-center",
                isBest
                  ? "border-[#FACC15] bg-gradient-to-br from-[#FFFBEB] via-white to-amber-50/75 ring-1 ring-[#FACC15]/50 shadow-[0_16px_38px_-22px_rgba(234,179,8,0.55)]"
                  : "border-slate-200/80 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.35)] hover:border-[#FACC15]/60",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-2xl text-sm font-bold shadow-xs",
                      isBest
                        ? "bg-[#FACC15] text-[#0F172A]"
                        : "bg-slate-100 text-slate-700",
                    )}
                  >
                    #{index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#0F172A]">Carrier {index + 1}</p>
                      {isBest ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FACC15]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0F172A]">
                          <Sparkles className="size-3 text-amber-700" aria-hidden /> Best value
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                      <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden />
                      Verified all-in rate
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold tabular-nums tracking-tight text-[#0F172A]">
                    {formatInr(quote.clientPriceInr)}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">All-in freight</p>
                </div>
              </div>

              {isBest ? (
                <FocusCta className={isDesk ? "w-full" : undefined}>{ctaButton}</FocusCta>
              ) : (
                ctaButton
              )}
            </motion.li>
          );
        })}
      </ul>

      <Sheet
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        personaClass="persona-client"
        title="Confirm award & terms"
        description="Review binding terms before confirming your carrier selection and creating an indent."
        className="max-w-lg bg-background text-foreground"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="brand"
              className="rounded-full bg-[#FACC15] px-5 font-semibold text-[#0F172A] shadow-sm hover:bg-[#eab308]"
              disabled={!penaltyAccepted || submitting}
              onClick={() => void confirmAward()}
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" /> Processing…
                </>
              ) : (
                "Accept & start indent creation"
              )}
            </Button>
          </div>
        }
      >
        <ol className="space-y-3 text-sm leading-relaxed text-foreground">
          {CARRIER_AWARD_TERMS.map((term, termIndex) => (
            <li
              key={term.title}
              className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/75 p-3.5"
            >
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#FACC15] text-xs font-bold text-[#0F172A]">
                {termIndex + 1}
              </span>
              <div>
                <p className="font-semibold text-[#0F172A]">{term.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{term.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <ShieldCheck
            className="mt-0.5 size-5 shrink-0 text-amber-700"
            aria-hidden
          />
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-amber-950">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 rounded border-amber-300 accent-[#FACC15]"
              checked={penaltyAccepted}
              onChange={(event) => setPenaltyAccepted(event.target.checked)}
            />
            <span>{CARRIER_PENALTY_CHECKBOX_LABEL}</span>
          </label>
        </div>
      </Sheet>
    </section>
  );
}

function RatesSectionHeader({
  isDesk,
  quoteCount,
  lowestInr,
}: {
  isDesk: boolean;
  quoteCount: number;
  lowestInr?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", isDesk ? "mb-0" : "mb-4")}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <Truck className="size-5" aria-hidden />
        </span>
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            Curated carrier quotes
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
              {quoteCount}
            </span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Compare broker-curated all-in offers sorted from lowest rate. Carrier identities stay anonymized.
          </p>
        </div>
      </div>
      {lowestInr ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold tabular-nums text-emerald-800">
          <Sparkles className="size-3.5 text-emerald-600" aria-hidden />
          Starts at {formatInr(lowestInr)}
        </span>
      ) : null}
    </div>
  );
}
