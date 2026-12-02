"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { durUI, easeStandard } from "@/components/motion/tokens";
import { cn } from "@/lib/utils";

const ALERT_TONES = {
  error: "border-rose-200 bg-rose-50 text-rose-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-sky-200 bg-sky-50 text-sky-900",
} as const;

/** Errors, warnings, and success messages that need immediate attention. */
export function AttentionAlert({
  children,
  tone = "error",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof ALERT_TONES;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.p
      role="alert"
      initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: durUI, ease: easeStandard }}
      className={cn("rounded-lg border px-3 py-2 text-sm", ALERT_TONES[tone], className)}
    >
      {children}
    </motion.p>
  );
}

/**
 * Wrap primary gold CTAs (award, quote, create) — soft entrance + hover emphasis.
 * Use sparingly on the main action per section.
 */
export function FocusCta({
  children,
  className,
  highlight = true,
}: {
  children: ReactNode;
  className?: string;
  /** Subtle one-time glow after mount */
  highlight?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      className={cn("inline-flex max-w-full", className)}
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: durUI, ease: easeStandard }}
      whileHover={reduceMotion ? undefined : { scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
    >
      {highlight && !reduceMotion ? (
        <span className="relative inline-flex max-w-full rounded-[inherit]">
          <span
            aria-hidden
            className="pointer-events-none absolute -inset-1 animate-pulse-ring rounded-[inherit] opacity-40"
          />
          {children}
        </span>
      ) : (
        children
      )}
    </motion.span>
  );
}

/** Draw focus to in-progress work (active trip, live auction row). */
export function FocusSurface({
  active,
  children,
  className,
}: {
  active: boolean;
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (!active) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(
        "rounded-[inherit]",
        active && "ring-1 ring-[#FACC15]/35",
        className,
      )}
      initial={reduceMotion ? false : { boxShadow: "0 0 0 0 rgba(250,204,21,0)" }}
      animate={
        reduceMotion
          ? undefined
          : {
              boxShadow: [
                "0 0 0 0 rgba(250,204,21,0)",
                "0 4px 24px -8px rgba(250,204,21,0.35)",
                "0 0 0 0 rgba(250,204,21,0)",
              ],
            }
      }
      transition={{
        boxShadow: { duration: 2.2, repeat: 2, repeatDelay: 2, ease: "easeInOut" },
      }}
    >
      {children}
    </motion.div>
  );
}