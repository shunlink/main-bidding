"use client";

import { Check, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export const TRIP_EXECUTION_STEPS = ["Awarded", "Dispatched", "In Transit", "Delivered"] as const;

export type TripMilestoneAt = {
  awarded?: string | null;
  dispatched?: string | null;
  inTransit?: string | null;
  delivered?: string | null;
};

const MILESTONE_KEYS: (keyof TripMilestoneAt)[] = [
  "awarded",
  "dispatched",
  "inTransit",
  "delivered",
];

function formatStepTime(iso?: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function progressBarPercent(step: number, stepCount: number) {
  if (stepCount <= 1) return 0;
  return (Math.max(0, step - 1) / (stepCount - 1)) * 100;
}

type VendorTripProgressStepperProps = {
  step: number;
  milestones?: TripMilestoneAt | null;
  className?: string;
};

/** Horizontal tracker: continuous yellow bar + symbolic nodes with glow. */
export function VendorTripProgressStepper({
  step,
  milestones,
  className,
}: VendorTripProgressStepperProps) {
  const clamped = Math.min(Math.max(step, 1), TRIP_EXECUTION_STEPS.length);
  const barFill = progressBarPercent(clamped, TRIP_EXECUTION_STEPS.length);
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("w-full min-w-[280px]", className)} role="list" aria-label="Trip progress">
      <div className="relative pt-0.5">
        <div
          aria-hidden
          className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[19px] border-t border-dashed border-slate-300/90"
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-[12.5%] top-[19px] h-0.5 -translate-y-px rounded-full bg-[#FACC15]"
          initial={false}
          animate={{ width: `${barFill * 0.75}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />

        <ol className="relative z-[1] flex w-full items-start">
          {TRIP_EXECUTION_STEPS.map((label, idx) => {
            const done =
              clamped > idx + 1 ||
              (clamped === TRIP_EXECUTION_STEPS.length && idx === TRIP_EXECUTION_STEPS.length - 1);
            const active = clamped === idx + 1 && !done;
            const pending = !done && !active;
            const milestoneKey = MILESTONE_KEYS[idx]!;
            const timestamp = formatStepTime(milestones?.[milestoneKey]);
            const showTime = (done || active) && timestamp;

            return (
              <li key={label} className="flex flex-1 flex-col items-center">
                <div className="grid h-9 w-9 place-items-center">
                  <motion.span
                    layout
                    animate={
                      active && !reduceMotion
                        ? {
                            scale: [1, 1.06, 1],
                            boxShadow: [
                              "0 0 0 5px rgba(254,240,138,0.65)",
                              "0 0 0 8px rgba(250,204,21,0.35)",
                              "0 0 0 5px rgba(254,240,138,0.65)",
                            ],
                          }
                        : { scale: 1 }
                    }
                    transition={
                      active && !reduceMotion
                        ? { duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }
                        : { duration: 0.25 }
                    }
                    className={cn(
                      "relative grid place-items-center rounded-full transition-shadow",
                      done && "size-7 bg-emerald-500 text-white shadow-2xs",
                      active &&
                        "size-8 border border-[#EAB308] bg-[#FACC15] text-[#0F172A] shadow-[0_0_0_5px_rgba(254,240,138,0.75)]",
                      pending && "size-6 border-2 border-slate-300/90 bg-white text-transparent",
                    )}
                  >
                    {done ? <Check className="size-3.5 stroke-[2.75]" aria-hidden /> : null}
                    {active ? <Truck className="size-4" strokeWidth={2.2} aria-hidden /> : null}
                  </motion.span>
                </div>

                <p
                  className={cn(
                    "mt-1.5 text-center text-[11px] leading-tight",
                    active
                      ? "font-bold text-[#0F172A]"
                      : done
                        ? "font-semibold text-[#0F172A]"
                        : "font-medium text-slate-400",
                  )}
                >
                  {label}
                </p>
                <p
                  className={cn(
                    "mt-0.5 min-h-[14px] text-center text-[10px] tabular-nums leading-tight",
                    showTime ? "text-slate-400" : "text-transparent",
                  )}
                  aria-hidden={!showTime}
                >
                  {showTime ? timestamp : "—"}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}