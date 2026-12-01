"use client";

import { Loader2, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  CARRIER_AWARD_TERMS,
  CARRIER_PENALTY_CHECKBOX_LABEL,
} from "@/components/client-requirements/carrier-award-terms";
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
    ? "space-y-4"
    : "mt-8 border-t border-border pt-6";

  if (loading) {
    return (
      <p className={cn("flex items-center gap-2 text-sm text-muted-foreground", !isDesk && "mt-6")}>
        <Loader2 className="size-4 animate-spin" /> Loading carrier rates…
      </p>
    );
  }

  if (error && quotes.length === 0) {
    return (
      <p className={cn("text-sm text-destructive", !isDesk && "mt-6")} role="alert">
        {error}
      </p>
    );
  }

  if (quotes.length === 0) {
    return (
      <p className={cn("text-sm text-muted-foreground", !isDesk && "mt-6")}>
        Carrier rates are being prepared. Check back shortly.
      </p>
    );
  }

  return (
    <section className={sectionClass}>
      <div
        className={cn(
          isDesk && "sticky top-0 z-[1] -mx-1 border-b border-border bg-background/95 px-1 pb-3 backdrop-blur-sm",
        )}
      >
        <RatesSectionHeader isDesk={isDesk} quoteCount={sortedQuotes.length} />
      </div>

      {error ? (
        <p className="mb-3 text-sm text-destructive" role="alert">{error}</p>
      ) : null}

      <ul
        className={cn(
          "gap-3",
          isDesk
            ? "flex snap-x snap-mandatory overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible md:snap-none"
            : "grid",
        )}
      >
        {sortedQuotes.map((quote, index) => {
          const price = parsePriceInr(quote.clientPriceInr);
          const isBest =
            lowestPrice !== null && price === lowestPrice && sortedQuotes.length > 1;
          return (
            <li
              key={quote.id}
              className={cn(
                "flex shrink-0 snap-start flex-col justify-between gap-3 rounded-xl border bg-card px-4 py-4",
                isDesk ? "min-w-[min(100%,280px)] md:min-w-0" : "flex-wrap sm:flex-row sm:items-center",
                isBest ? "border-brand/40 ring-1 ring-brand/20" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    Carrier {index + 1}
                    {isBest ? (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-brand/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
                        <Sparkles className="size-3" /> Best value
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">All-in client rate</p>
                </div>
                <p className="text-lg font-semibold tabular-nums">
                  {formatInr(quote.clientPriceInr)}
                </p>
              </div>
              <Button
                type="button"
                variant="brand"
                size="sm"
                className={isDesk ? "w-full" : ""}
                onClick={() => openAwardDialog(quote.id)}
              >
                Select rate
              </Button>
            </li>
          );
        })}
      </ul>

      <Sheet
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        personaClass="persona-client"
        title="Terms & conditions"
        description="Review before accepting and starting indent creation."
        className="max-w-lg bg-background text-foreground"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              Reject
            </Button>
            <Button
              type="button"
              variant="brand"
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
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-foreground">
          {CARRIER_AWARD_TERMS.map((term) => (
            <li key={term.title}>
              <span className="font-semibold text-foreground">{term.title}. </span>
              <span className="text-muted-foreground">{term.body}</span>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <ShieldCheck
            className="mt-0.5 size-5 shrink-0 text-amber-700"
            aria-hidden
          />
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-amber-950">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 rounded border-amber-300 accent-[var(--brand)]"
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
}: {
  isDesk: boolean;
  quoteCount: number;
}) {
  return (
    <div className={isDesk ? "mb-0" : "mb-4"}>
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <Truck className="size-4 text-brand" /> Carrier rates
        <span className="rounded-md bg-muted px-1.5 text-xs font-semibold tabular-nums text-muted-foreground">
          {quoteCount}
        </span>
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Compare broker-quoted all-in rates. Swipe on mobile to browse — carrier identities are not shown.
      </p>
    </div>
  );
}
