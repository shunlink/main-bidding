"use client";

import { Building2, Truck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { cn } from "@/lib/utils";

/** Segmented control that re-themes the auth page between shipper and carrier. */
export function PersonaSwitch({
  persona,
  tone = "default",
}: {
  persona: AuthPersona;
  tone?: "default" | "onPhoto";
}) {
  const onPhoto = tone === "onPhoto";
  const loginPaths = { client: "/client", vendor: "/vendor" } as const;
  const options = [
    {
      value: "client" as const,
      label: onPhoto
        ? persona === "vendor"
          ? "Carrier Desk"
          : "Shipper Console"
        : "I ship freight",
      icon: Building2,
    },
    {
      value: "vendor" as const,
      label: onPhoto ? "Vendor Portal" : "I haul freight",
      icon: Truck,
    },
  ];
  return (
    <div className={cn("grid grid-cols-2 gap-1 p-1", onPhoto ? "w-fit rounded-full bg-black/30 backdrop-blur" : "rounded-xl border border-border bg-muted/60")}>
      {options.map((option) => {
        const active = option.value === persona;
        const Icon = option.icon;
        return (
          <Link
            key={option.value}
            href={loginPaths[option.value]}
            replace
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={cn(
              "relative flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium transition-colors",
              onPhoto ? "rounded-full" : "rounded-lg",
              active
                ? onPhoto
                  ? "text-[#1a1400]"
                  : "text-foreground"
                : onPhoto
                  ? "text-white/80 hover:text-white"
                  : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="persona-switch"
                className={cn(
                  "absolute inset-0 shadow-sm",
                  onPhoto ? "rounded-full bg-[#f5c518]" : "rounded-lg border border-border bg-card",
                )}
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            ) : null}
            <Icon className={cn("relative size-4", active && !onPhoto && "text-brand", active && onPhoto && "text-[#1a1400]")} />
            <span className="relative">{option.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
