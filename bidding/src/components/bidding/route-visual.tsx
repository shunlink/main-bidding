"use client";

import { Fragment } from "react";
import { ArrowRight, Truck } from "lucide-react";
import { motion } from "motion/react";

import type { RequirementLocation } from "@/features/client-requirements/types";
import { cn } from "@/lib/utils";

function placeLine(location: RequirementLocation) {
  return [location.city, location.state].filter(Boolean).join(", ");
}

/** Origin → destination strip with an animated truck travelling the lane. */
export function RouteVisual({
  pickup,
  destination,
  className,
}: {
  pickup: RequirementLocation;
  destination: RequirementLocation;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-[minmax(0,1fr)_minmax(80px,1.2fr)_minmax(0,1fr)] items-center gap-3", className)}>
      <Endpoint label="Pickup" location={pickup} />
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t-2 border-dashed border-brand/40" />
        <span className="absolute left-0 top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-brand ring-4 ring-brand/20" />
        <span className="absolute right-0 top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-brand bg-card" />
        <motion.span
          className="absolute top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-brand text-brand-foreground shadow-[0_4px_14px_-2px_var(--brand)]"
          initial={{ left: "4%" }}
          animate={{ left: ["4%", "calc(96% - 28px)"] }}
          transition={{ duration: 3.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        >
          <Truck className="size-3.5" />
        </motion.span>
      </div>
      <Endpoint label="Drop" location={destination} align="right" />
    </div>
  );
}

function Endpoint({
  label,
  location,
  align = "left",
}: {
  label: string;
  location: RequirementLocation;
  align?: "left" | "right";
}) {
  return (
    <div className={cn("min-w-0", align === "right" && "text-right")}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="truncate text-base font-semibold tracking-tight" title={location.label}>
        {location.city || location.label}
      </p>
      <p className="truncate text-xs text-muted-foreground">
        {location.city ? location.label : placeLine(location)}
        {location.pincode ? ` · ${location.pincode}` : ""}
      </p>
    </div>
  );
}

function splitRouteParts(summary: string): string[] {
  const arrowParts = summary
    .split(/\s*(?:→|->)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (arrowParts.length >= 2) return arrowParts;
  return summary
    .split(/\s*(?:–|—| to )\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Splits "Pune → Chennai" style summaries for compact list rows with a clear arrow. */
export function RouteSummaryInline({
  summary,
  className,
  arrowClassName,
}: {
  summary: string;
  className?: string;
  arrowClassName?: string;
}) {
  const parts = splitRouteParts(summary);
  if (parts.length < 2) {
    return <span className={cn("truncate", className)}>{summary}</span>;
  }
  return (
    <span className={cn("inline-flex max-w-full min-w-0 items-center gap-1.5", className)}>
      {parts.map((part, index) => (
        <Fragment key={`${index}-${part}`}>
          {index > 0 ? (
            <ArrowRight
              className={cn("size-[0.95em] shrink-0 text-black", arrowClassName)}
              strokeWidth={2.25}
              aria-hidden
            />
          ) : null}
          <span className="truncate">{part}</span>
        </Fragment>
      ))}
    </span>
  );
}
