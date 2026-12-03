"use client";

import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarClock,
  Check,
  CheckCircle2,
  Layers,
  Loader2,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  CARRIER_AWARD_TERMS,
  CARRIER_PENALTY_CHECKBOX_LABEL,
} from "@/components/client-requirements/carrier-award-terms";
import {
  RequirementHighlightCard,
  RequirementLaneBanner,
} from "@/components/client-requirements/requirement-showcase";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { FocusCta } from "@/components/motion/focus-attention";
import { staggerDelay, transitionEntrance } from "@/components/motion/tokens";
import { Button } from "@/components/ui/button";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type { VehicleType } from "@/features/client-requirements/types";
import type { ClientCuratedAwardView } from "@/lib/auction/client-service";
import { clientAssets } from "@/lib/client-assets";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { linkPath, withBasePath } from "@/lib/env";
import { formatDate, formatDateTime, formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";

type CuratedAwardWorkspaceProps = {
  companyId: string;
  view: ClientCuratedAwardView;
};

function parsePrice(value: string): number {
  const n = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
}

export function CuratedAwardWorkspace({
  companyId,
  view,
}: CuratedAwardWorkspaceProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [penaltyAccepted, setPenaltyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const lowestQuote = useMemo(() => {
    if (view.quotes.length === 0) return null;
    return view.quotes.reduce((best, current) =>
      parsePrice(current.clientPriceInr) < parsePrice(best.clientPriceInr) ? current : best,
    );
  }, [view.quotes]);

  const selectedEntry = useMemo(() => {
    if (!selectedQuoteId) return null;
    const index = view.quotes.findIndex((q) => q.id === selectedQuoteId);
    if (index < 0) return null;
    return { quote: view.quotes[index]!, number: index + 1 };
  }, [selectedQuoteId, view.quotes]);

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
  const detailHref = linkPath(
    `/client/requirements/${encodeURIComponent(view.requirement.id)}?companyId=${encodeURIComponent(companyId)}`,
  );

  const heroBack = (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={requirementsHref}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm transition hover:border-[#FACC15]/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
      >
        <ArrowLeft className="size-3.5" />
        All requirements
      </Link>
      <Link
        href={detailHref}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-medium text-white/85 backdrop-blur-sm transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
      >
        Load overview
      </Link>
    </div>
  );

  const vehicleLabel =
    VEHICLE_TYPE_LABELS[view.requirement.vehicleType as VehicleType] ??
    view.requirement.vehicleType;

  if (success) {
    return (
      <ClientPageShell
        showHero={false}
        eyebrow={CLIENT_HERO_EYEBROW.award}
        title="Requirement awarded"
        description="Your carrier selection is confirmed and handed off for indent creation."
        titleIcon={<ShellTitleIcon icon={Award} />}
        heroChildren={heroBack}
        contentClassName="max-w-xl"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-4 rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-white to-amber-50/60 p-10 text-center shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]"
        >
          <span className="grid size-16 place-items-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-xs">
            <CheckCircle2 className="size-9" aria-hidden />
          </span>
          <div className="space-y-1">
            <p className="text-lg font-bold text-[#0F172A]">Carrier selection confirmed</p>
            {selectedEntry ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-semibold text-emerald-800">
                Carrier {selectedEntry.number} · {formatInr(selectedEntry.quote.clientPriceInr)}
              </p>
            ) : null}
          </div>
          <p className="text-sm text-slate-600">Redirecting you to your requirements workspace…</p>
        </motion.div>
      </ClientPageShell>
    );
  }

  return (
    <ClientPageShell
      showHero={false}
      eyebrow={CLIENT_HERO_EYEBROW.award}
      title="Choose your freight rate"
      description="Compare finalized all-in carrier rates curated by operations and award in one click."
      titleIcon={<ShellTitleIcon icon={Award} />}
      titleLineClamp
      heroChildren={heroBack}
      contentClassName="max-w-6xl space-y-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RequirementHighlightCard
          index={0}
          tone="amber"
          label="Best curated rate"
          value={lowestQuote ? formatInr(lowestQuote.clientPriceInr) : "—"}
          caption="Lowest verified all-in offer"
          imageSrc={clientAssets.kpiAmountOutstanding}
        />
        <RequirementHighlightCard
          index={1}
          tone="blue"
          label="Available quotes"
          value={`${view.quotes.length} ${view.quotes.length === 1 ? "Rate" : "Rates"}`}
          caption="Anonymized carrier comparison"
          icon={Layers}
        />
        <RequirementHighlightCard
          index={2}
          tone="green"
          label="Pickup schedule"
          value={formatDate(view.requirement.pickupAt)}
          caption={formatDateTime(view.requirement.pickupAt)}
          icon={CalendarClock}
        />
        <RequirementHighlightCard
          index={3}
          tone="violet"
          label="Vehicle required"
          value={vehicleLabel}
          caption="Ready for indent creation"
          imageSrc={clientAssets.kpiDashboardTotalLoads}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,1fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
            <RequirementLaneBanner
              routeTitle={view.requirement.title}
              badges={
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0F172A]">
                  <Sparkles className="size-3" aria-hidden /> Ready to award
                </span>
              }
              subtitle={<span>{view.requirement.routeSummary}</span>}
            />
            <div className="p-5 sm:p-6">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/75 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  <Package className="size-3" aria-hidden /> Cargo &amp; material
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {view.requirement.materialDescription}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Select a carrier rate ({view.quotes.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Carrier identities stay masked until award confirmation.
                </p>
              </div>
              {lowestQuote ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  Lowest offer {formatInr(lowestQuote.clientPriceInr)}
                </span>
              ) : null}
            </div>

            <ul className="grid gap-3.5">
              {view.quotes.map((quote, index) => {
                const selected = selectedQuoteId === quote.id;
                const isBest = view.quotes.length > 1 && lowestQuote?.id === quote.id;
                const motionProps = reduceMotion
                  ? {}
                  : {
                      initial: { opacity: 0, y: 10 },
                      animate: { opacity: 1, y: 0 },
                      transition: { ...transitionEntrance, delay: staggerDelay(index) },
                    };

                return (
                  <motion.li key={quote.id} {...motionProps}>
                    <button
                      type="button"
                      onClick={() => setSelectedQuoteId(quote.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-4 rounded-3xl border bg-white px-5 py-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none sm:px-6 sm:py-5",
                        selected
                          ? "border-[#FACC15] bg-gradient-to-r from-[#FFFBEB] via-white to-amber-50/75 ring-2 ring-[#FACC15]/55 shadow-[0_16px_38px_-22px_rgba(234,179,8,0.55)]"
                          : isBest
                            ? "border-[#FACC15]/60 bg-gradient-to-r from-[#FFFBEB]/60 to-white shadow-sm hover:border-[#FACC15]"
                            : "border-slate-200/80 shadow-sm hover:border-[#FACC15]/50",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-2xl text-sm font-bold transition-colors",
                            selected
                              ? "bg-[#FACC15] text-[#0F172A] shadow-xs"
                              : isBest
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600",
                          )}
                        >
                          {selected ? <Check className="size-5 stroke-[2.5]" aria-hidden /> : `#${index + 1}`}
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
                            All-in verified client rate
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-2xl font-extrabold tabular-nums tracking-tight text-[#0F172A]">
                          {formatInr(quote.clientPriceInr)}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">
                          {selected ? "Selected" : "Click to select"}
                        </p>
                      </div>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
            <div className="rounded-2xl bg-[linear-gradient(135deg,#0B132B,#172554)] p-5 text-white shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FACC15]">
                Award summary
              </p>
              {selectedEntry ? (
                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Carrier {selectedEntry.number}
                    </p>
                    <p className="text-xs text-slate-300">All-in curated rate</p>
                  </div>
                  <p className="text-2xl font-extrabold tabular-nums text-[#FACC15]">
                    {formatInr(selectedEntry.quote.clientPriceInr)}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-200">
                  Choose one of the carrier rates on the left to review your confirmation total.
                </p>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Terms &amp; conditions
              </h2>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#0F172A]">
                {CARRIER_AWARD_TERMS.map((term, termIndex) => (
                  <li
                    key={term.title}
                    className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/75 p-3"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#FACC15] text-[11px] font-bold text-[#0F172A]">
                      {termIndex + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="font-semibold text-[#0F172A]">{term.title}. </span>
                      <span className="text-xs text-slate-600">{term.body}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div
              className={cn(
                "flex gap-3 rounded-2xl border p-4 transition",
                penaltyAccepted
                  ? "border-[#FACC15] bg-amber-50 ring-1 ring-[#FACC15]/40"
                  : "border-amber-200/80 bg-amber-50/80",
              )}
            >
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-amber-700"
                aria-hidden
              />
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-amber-950 sm:text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 rounded border-amber-300 accent-[#FACC15]"
                  checked={penaltyAccepted}
                  onChange={(event) => setPenaltyAccepted(event.target.checked)}
                />
                <span>{CARRIER_PENALTY_CHECKBOX_LABEL}</span>
              </label>
            </div>

            {error ? (
              <p
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <FocusCta className="w-full" highlight={canSubmit}>
              <Button
                type="button"
                variant="brand"
                disabled={!canSubmit}
                onClick={() => void handleAward()}
                className="w-full rounded-full bg-[#FACC15] px-6 py-3 text-sm font-bold text-[#0F172A] shadow-sm transition hover:bg-[#eab308] disabled:opacity-50"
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
                    <ArrowRight className="size-4" aria-hidden />
                  </>
                )}
              </Button>
            </FocusCta>
          </section>
        </aside>
      </div>
    </ClientPageShell>
  );
}
