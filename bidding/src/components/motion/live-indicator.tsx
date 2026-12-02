"use client";

import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

type LiveIndicatorProps = {
  label?: string;
  className?: string;
  /** Smaller chip for table rows */
  size?: "sm" | "md";
};

/** Pulsing dot for live auctions / active collection — respects reduced motion. */
export function LiveIndicator({ label = "Live", className, size = "md" }: LiveIndicatorProps) {
  const reduceMotion = useReducedMotion();

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        size === "sm"
          ? "bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700"
          : "bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-700",
        className,
      )}
    >
      <span className="relative flex size-2 shrink-0">
        {!reduceMotion ? (
          <span
            aria-hidden
            className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60"
          />
        ) : null}
        <span
          aria-hidden
          className="relative inline-flex size-2 rounded-full bg-emerald-500"
        />
      </span>
      {label}
    </span>
  );
}