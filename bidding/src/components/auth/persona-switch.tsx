"use client";

import { Building2, Truck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { cn } from "@/lib/utils";

/** Segmented control that re-themes the auth page between shipper and carrier. */
export function PersonaSwitch({
  persona,
  basePath,
}: {
  persona: AuthPersona;
  basePath: string;
}) {
  const options = [
    { value: "client" as const, label: "I ship freight", icon: Building2 },
    { value: "vendor" as const, label: "I haul freight", icon: Truck },
  ];
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/60 p-1">
      {options.map((option) => {
        const active = option.value === persona;
        const Icon = option.icon;
        return (
          <Link
            key={option.value}
            href={`${basePath}?as=${option.value}`}
            replace
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={cn(
              "relative flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="persona-switch"
                className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            ) : null}
            <Icon className={cn("relative size-4", active && "text-brand")} />
            <span className="relative">{option.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
