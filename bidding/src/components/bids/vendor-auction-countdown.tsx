"use client";

import { Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { LiveIndicator } from "@/components/motion/live-indicator";
import { cn } from "@/lib/utils";

export function formatAuctionCountdown(remainingMs: number, withSeconds = false): string {
  if (remainingMs <= 0) return withSeconds ? "00:00:00" : "0m";
  if (withSeconds) {
    const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
  }
  const totalMinutes = Math.ceil(remainingMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

function splitHms(remainingMs: number): [string, string, string] {
  if (remainingMs <= 0) return ["00", "00", "00"];
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")) as [string, string, string];
}

type VendorAuctionCountdownProps = {
  closesAt: string | null | undefined;
  variant?: "compact" | "prominent" | "hero";
  className?: string;
  onClosed?: () => void;
};

export function VendorAuctionCountdown({
  closesAt,
  variant = "prominent",
  className,
  onClosed,
}: VendorAuctionCountdownProps) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const onClosedRef = useRef(onClosed);
  const firedClosedRef = useRef(false);
  onClosedRef.current = onClosed;

  useEffect(() => {
    firedClosedRef.current = false;
    if (!closesAt) {
      setRemainingMs(null);
      return;
    }
    const tick = () => {
      const ms = Date.parse(closesAt) - Date.now();
      setRemainingMs(ms);
      if (ms <= 0 && !firedClosedRef.current) {
        firedClosedRef.current = true;
        onClosedRef.current?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 1_000);
    return () => window.clearInterval(id);
  }, [closesAt]);

  if (!closesAt || remainingMs === null) {
    return null;
  }

  const closed = remainingMs <= 0;
  const urgent = remainingMs > 0 && remainingMs < 30 * 60_000;

  if (variant === "compact") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
          closed
            ? "bg-muted text-muted-foreground"
            : urgent
              ? "bg-destructive/15 text-destructive"
              : "bg-brand/10 text-brand",
          className,
        )}
      >
        <Timer className="size-3 shrink-0" />
        {closed ? "Closed" : formatAuctionCountdown(remainingMs, false)}
      </span>
    );
  }

  if (variant === "hero") {
    const [hh, mm, ss] = splitHms(remainingMs);
    const units = [
      { value: hh, label: "Hrs" },
      { value: mm, label: "Mins" },
      { value: ss, label: "Secs" },
    ];
    return (
      <div className={cn("text-center", className)} role="status" aria-live="polite">
        <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-300">
          <Timer className="size-3.5 text-[#FACC15]" aria-hidden />
          {closed ? "Auction Closed" : "Auction Ends In"}
        </p>
        <div className="mt-2.5 flex items-start justify-center gap-2 sm:gap-3">
          {units.map((unit, idx) => (
            <div key={unit.label} className="flex items-start gap-2 sm:gap-3">
              {idx > 0 ? (
                <span className="pt-0.5 font-mono text-2xl font-bold text-[#FACC15]/80 sm:text-3xl">
                  :
                </span>
              ) : null}
              <div className="min-w-[2.5rem]">
                <p
                  className={cn(
                    "font-mono text-3xl font-extrabold tabular-nums tracking-tight sm:text-[2.125rem]",
                    closed ? "text-slate-400" : urgent ? "text-rose-400" : "text-[#FACC15]",
                  )}
                >
                  {unit.value}
                </p>
                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {unit.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3",
        closed
          ? "border-border bg-muted/50"
          : urgent
            ? "auction-urgent-pulse border-destructive/40 bg-destructive/10"
            : "border-brand/35 bg-brand/5",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <MotionLabel closed={closed} urgent={urgent} />
      <p
        className={cn(
          "font-mono text-2xl font-bold tabular-nums tracking-tight",
          closed ? "text-muted-foreground" : urgent ? "text-destructive" : "text-foreground",
        )}
      >
        {closed ? "—" : formatAuctionCountdown(remainingMs, true)}
      </p>
    </div>
  );
}

function MotionLabel({ closed, urgent }: { closed: boolean; urgent: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!closed && !urgent ? <LiveIndicator label="Live" size="sm" /> : null}
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Timer
          className={cn(
            "size-4 shrink-0",
            closed ? "text-muted-foreground" : urgent ? "text-destructive" : "text-brand",
          )}
        />
        <span>{closed ? "Auction closed" : urgent ? "Closing soon" : "Auction closes in"}</span>
      </p>
    </div>
  );
}
