"use client";

import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { staggerDelay, transitionEntrance } from "@/components/motion/tokens";
import { ClientAssetImage } from "@/components/ui/client-asset-image";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CARD_TONES = {
  blue: "bg-gradient-to-br from-white to-blue-50",
  green: "bg-gradient-to-br from-white to-emerald-50",
  amber: "bg-gradient-to-br from-white to-amber-50",
  violet: "bg-gradient-to-br from-white to-violet-50",
} as const;

const ICON_TONES = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-emerald-100 text-emerald-600",
  amber: "bg-amber-100 text-amber-700",
  violet: "bg-violet-100 text-violet-600",
} as const;

const LABEL_ICON_TONES = {
  blue: "text-blue-600",
  green: "text-emerald-600",
  amber: "text-amber-600",
  violet: "text-violet-600",
} as const;

export type ShipperKpiCardProps = {
  label: string;
  labelIcon?: LucideIcon;
  value: string | number;
  loading?: boolean;
  tone?: keyof typeof CARD_TONES;
  /** Stagger entrance when KPI row mounts */
  index?: number;
} & ({ icon: LucideIcon; imageSrc?: never } | { imageSrc: string; icon?: never });

export function ShipperKpiCard({
  label,
  labelIcon: LabelIcon,
  value,
  icon: Icon,
  imageSrc,
  loading = false,
  tone = "blue",
  index = 0,
}: ShipperKpiCardProps) {
  const reduceMotion = useReducedMotion();
  const className = cn(
    "flex items-center justify-between gap-3 rounded-3xl border border-white p-4 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.45)] transition duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none sm:p-5",
    CARD_TONES[tone],
  );
  const inner = (
    <>
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          {LabelIcon ? (
            <LabelIcon className={cn("size-4 shrink-0", LABEL_ICON_TONES[tone])} aria-hidden />
          ) : null}
          <span className="truncate">{label}</span>
        </p>
        <p className="mt-1.5 text-3xl font-bold tabular-nums tracking-tight text-[#0F172A]">
          {loading ? <Skeleton className="mt-0.5 h-9 w-14" /> : value}
        </p>
      </div>
      {imageSrc ? (
        <span className="relative size-16 shrink-0 sm:size-[4.5rem]">
          <ClientAssetImage
            src={imageSrc}
            alt=""
            decorative
            width={96}
            height={96}
            className="pointer-events-none absolute inset-0 size-full object-contain opacity-95"
          />
        </span>
      ) : (
        <span
          className={cn(
            "grid size-16 shrink-0 place-items-center rounded-2xl sm:size-[4.5rem]",
            ICON_TONES[tone],
          )}
        >
          {Icon ? <Icon className="size-8" strokeWidth={1.75} /> : null}
        </span>
      )}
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
