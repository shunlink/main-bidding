"use client";

import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  CARRIER_AWARD_TERMS,
  CARRIER_PENALTY_CHECKBOX_LABEL,
} from "@/components/client-requirements/carrier-award-terms";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { Button } from "@/components/ui/button";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type { VehicleType } from "@/features/client-requirements/types";
import type { ClientCuratedAwardView } from "@/lib/auction/client-service";
import { linkPath, withBasePath } from "@/lib/env";
import { formatDateTime, formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type CuratedAwardWorkspaceProps = {
  companyId: string;
  view: ClientCuratedAwardView;
};

export function CuratedAwardWorkspace({
  companyId,
  view,
}: CuratedAwardWorkspaceProps) {
  const router = useRouter();
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [penaltyAccepted, setPenaltyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const canSubmit =
    Boolean(selectedQuoteId) && penaltyAccepted && !submitting && !success;

  async function handleAward() {
    if (!selectedQuoteId || !penaltyAccepted) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        withBasePath(`/api/client/requirements/${view.requirement.id}/award-curated`),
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
      };

      if (!response.ok) {
        throw new Error(
          payload.error?.message ?? "Could not award this requirement.",
        );
      }

      setSuccess(true);
      window.setTimeout(() => {
        router.push(
          linkPath(`/client/requirements?companyId=${encodeURIComponent(companyId)}`),
        );
      }, 1800);
    } catch (awardError) {
      setError(
        awardError instanceof Error
          ? awardError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const requirementsHref = linkPath(
    `/client/requirements?companyId=${encodeURIComponent(companyId)}`,
  );

  const heroBack = (
    <Link
      href={requirementsHref}
      className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40"
    >
      <ArrowLeft className="size-4" />
      All requirements
    </Link>
  );

  if (success) {
    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.award}
        title="Requirement awarded"
        description="Your carrier selection is confirmed."
        contentClassName="max-w-lg"
      >
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <CheckCircle2 className="size-12 text-emerald-600" aria-hidden />
          <p className="text-sm text-slate-600">Redirecting you to your requirements…</p>
        </div>
      </ClientPageShell>
    );
  }

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.award}
      title="Choose your freight rate"
      description="Compare finalized all-in rates from operations. Carrier identities are not shown on this screen."
      titleLineClamp
      heroChildren={heroBack}
      contentClassName="max-w-3xl space-y-8"
    >
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <h2 className="text-base font-semibold">{view.requirement.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {view.requirement.routeSummary}
        </p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Pickup</dt>
            <dd className="font-medium">
              {formatDateTime(view.requirement.pickupAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Vehicle</dt>
            <dd className="font-medium">
              {VEHICLE_TYPE_LABELS[view.requirement.vehicleType as VehicleType] ??
                view.requirement.vehicleType}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Material</dt>
            <dd className="font-medium">{view.requirement.materialDescription}</dd>
          </div>
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Available rates ({view.quotes.length})
        </h2>
        <ul className="grid gap-3">
          {view.quotes.map((quote, index) => {
            const selected = selectedQuoteId === quote.id;
            return (
              <li key={quote.id}>
                <button
                  type="button"
                  onClick={() => setSelectedQuoteId(quote.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-colors",
                    selected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full text-sm font-semibold",
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">Carrier {index + 1}</p>
                      <p className="text-xs text-muted-foreground">
                        All-in client rate
                      </p>
                    </div>
                  </div>
                  <p className="text-xl font-semibold tabular-nums">
                    {formatInr(quote.clientPriceInr)}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Terms &amp; conditions
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground">
          {CARRIER_AWARD_TERMS.map((term) => (
            <li key={term.title}>
              <span className="font-semibold text-foreground">{term.title}. </span>
              <span className="text-muted-foreground">{term.body}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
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
      </section>

      {error ? (
        <p className="text-sm text-destructive" role="alert">{error}</p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="brand"
          disabled={!canSubmit}
          onClick={() => void handleAward()}
          className="min-w-[200px]"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden />
              Confirming…
            </>
          ) : (
            <>
              <Truck aria-hidden />
              Accept &amp; start indent creation
            </>
          )}
        </Button>
      </div>
    </ClientPageShell>
  );
}
