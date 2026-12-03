"use client";

import type { LucideIcon } from "lucide-react";
import { Check, Sparkles, XCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { staggerDelay, transitionEntrance } from "@/components/motion/tokens";
import { ClientAssetImage } from "@/components/ui/client-asset-image";
import type { RequirementStatus } from "@/features/client-requirements/types";
import { clientAssets } from "@/lib/client-assets";
import { HERO_BOTTOM_MIST_WHITE, HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
import { cn } from "@/lib/utils";

const CARD_TONES = {
  blue: "bg-gradient-to-br from-white via-white to-blue-50/90",
  green: "bg-gradient-to-br from-white via-white to-emerald-50/90",
  amber: "bg-gradient-to-br from-white via-white to-amber-50/90",
  violet: "bg-gradient-to-br from-white via-white to-violet-50/90",
} as const;

const ICON_TONES = {
  blue: "bg-blue-100/90 text-blue-600",
  green: "bg-emerald-100/90 text-emerald-600",
  amber: "bg-amber-100/90 text-amber-700",
  violet: "bg-violet-100/90 text-violet-600",
} as const;

export type ShowcaseTone = keyof typeof CARD_TONES;

export type RequirementHighlightCardProps = {
  label: string;
  value: string;
  caption?: string;
  tone?: ShowcaseTone;
  icon?: LucideIcon;
  imageSrc?: string;
  index?: number;
};

/** Floating pastel gradient summary card matching `ShipperKpiCard` proportions. */
export function RequirementHighlightCard({
  label,
  value,
  caption,
  tone = "blue",
  icon: Icon,
  imageSrc,
  index = 0,
}: RequirementHighlightCardProps) {
  const reduceMotion = useReducedMotion();
  const className = cn(
    "flex min-w-0 items-center justify-between gap-3 rounded-3xl border border-white p-4 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.45)] transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none sm:p-5",
    CARD_TONES[tone],
  );

  const inner = (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 truncate text-xl font-bold tabular-nums tracking-tight text-[#0F172A] sm:text-2xl">
          {value}
        </p>
        {caption ? (
          <p className="mt-1 truncate text-[11px] font-medium text-slate-500">{caption}</p>
        ) : null}
      </div>
      {imageSrc ? (
        <span className="relative size-14 shrink-0 sm:size-16">
          <ClientAssetImage
            src={imageSrc}
            alt=""
            decorative
            width={80}
            height={80}
            className="pointer-events-none absolute inset-0 size-full object-contain opacity-95"
          />
        </span>
      ) : Icon ? (
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-2xl shadow-xs sm:size-14",
            ICON_TONES[tone],
          )}
        >
          <Icon className="size-6 sm:size-7" strokeWidth={1.85} aria-hidden />
        </span>
      ) : null}
    </>
  );

  if (reduceMotion) {
    return <div className={className}>{inner}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...transitionEntrance, delay: staggerDelay(index) }}
      className={className}
    >
      {inner}
    </motion.div>
  );
}

/** Blended truck banner card header modeled after the portal's showcase hero aesthetic. */
export function RequirementLaneBanner({
  routeTitle,
  subtitle,
  badges,
  actions,
  className,
}: {
  routeTitle: string;
  subtitle?: ReactNode;
  badges?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative min-h-[188px] overflow-hidden", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={clientAssets.bannerTruck}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[76%_54%] saturate-[1.06]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: HERO_NAVY_SWEEP_CARD }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-28"
        style={{ background: HERO_BOTTOM_MIST_WHITE }}
      />
      <div className="relative z-10 flex min-h-[196px] flex-col justify-between gap-4 p-5 pb-12 sm:p-6 sm:pb-14">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {badges ? <div className="flex flex-wrap items-center gap-2">{badges}</div> : <span />}
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        <div className="min-w-0 space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <RouteSummaryInline summary={routeTitle} arrowClassName="text-white" />
          </h2>
          {subtitle ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-200/95 sm:text-sm">
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const LIFECYCLE_STEPS = [
  { key: "draft", label: "Draft Created", hint: "Lane & cargo defined" },
  { key: "live", label: "Live Auction", hint: "Carriers compete" },
  { key: "curated", label: "Rates Ready", hint: "Compare quotes" },
  { key: "awarded", label: "Awarded & Indent", hint: "Dispatch ready" },
] as const;

function stepNumberForStatus(status: RequirementStatus): number {
  switch (status) {
    case "DRAFT":
      return 1;
    case "PUBLISHED":
    case "AUCTION_LIVE":
    case "AUCTION_CLOSED":
      return 2;
    case "CURATED":
      return 3;
    case "AWARDED":
    case "INDENT_CREATED":
    case "CLOSED":
      return 4;
    case "CANCELLED":
      return 1;
  }
}

/** Visual progress strip showing where the freight requirement sits in its lifecycle. */
export function RequirementLifecycleStepper({
  status,
  className,
}: {
  status: RequirementStatus;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const cancelled = status === "CANCELLED";
  const allCompleted = status === "AWARDED" || status === "INDENT_CREATED" || status === "CLOSED";
  const currentStep = stepNumberForStatus(status);
  const progressPct = cancelled
    ? 0
    : allCompleted
      ? 100
      : ((currentStep - 1) / (LIFECYCLE_STEPS.length - 1)) * 100;

  if (cancelled) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 bg-gradient-to-b from-white via-rose-50/60 to-white px-5 py-3.5 text-xs font-medium text-rose-800 sm:px-6",
          className,
        )}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600">
          <XCircle className="size-4" aria-hidden />
        </span>
        <span>This requirement was cancelled. Bidding and carrier award are closed.</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-gradient-to-b from-white via-slate-50/45 to-white px-4 py-4 sm:px-6",
        className,
      )}
      role="list"
      aria-label="Requirement lifecycle progress"
    >
      <div className="relative mx-auto max-w-4xl pt-0.5">
        <div
          aria-hidden
          className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[16px] h-0.5 rounded-full bg-slate-200"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-[12.5%] top-[16px] h-0.5 rounded-full bg-[#FACC15]"
          initial={false}
          animate={{ width: `${progressPct * 0.75}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
        <ol className="relative z-[1] grid grid-cols-4 gap-2">
          {LIFECYCLE_STEPS.map((step, index) => {
            const stepNum = index + 1;
            const done = allCompleted || currentStep > stepNum;
            const active = !allCompleted && currentStep === stepNum;
            const pending = !done && !active;

            return (
              <li key={step.key} className="flex flex-col items-center text-center">
                <motion.span
                  animate={
                    active && !reduceMotion
                      ? {
                          scale: [1, 1.07, 1],
                          boxShadow: [
                            "0 0 0 0 rgba(250,204,21,0)",
                            "0 0 14px rgba(250,204,21,0.55)",
                            "0 0 0 0 rgba(250,204,21,0)",
                          ],
                        }
                      : { scale: 1 }
                  }
                  transition={
                    active && !reduceMotion
                      ? { duration: 2.3, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }
                      : { duration: 0.25 }
                  }
                  className={cn(
                    "grid size-8 place-items-center rounded-full border-2 text-xs font-bold transition-shadow",
                    done &&
                      "border-emerald-500 bg-emerald-500 text-white shadow-[0_0_0_4px_rgba(255,255,255,1)]",
                    active &&
                      "border-[#EAB308] bg-[#FACC15] text-[#0F172A] shadow-[0_0_0_4px_rgba(255,255,255,1),0_0_16px_rgba(250,204,21,0.45)]",
                    pending &&
                      "border-slate-200 bg-white text-slate-400 shadow-[0_0_0_4px_rgba(255,255,255,1)]",
                  )}
                >
                  {done ? (
                    <Check className="size-4 stroke-[2.5]" aria-hidden />
                  ) : active ? (
                    <Sparkles className="size-3.5" aria-hidden />
                  ) : (
                    stepNum
                  )}
                </motion.span>
                <p
                  className={cn(
                    "mt-2 text-[11px] leading-tight sm:text-xs",
                    active
                      ? "font-bold text-[#0F172A]"
                      : done
                        ? "font-semibold text-[#0F172A]"
                        : "font-medium text-slate-400",
                  )}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 hidden text-[10px] text-slate-500 sm:block">
                  {step.hint}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
