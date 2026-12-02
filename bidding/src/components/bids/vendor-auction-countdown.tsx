"use client";

import { Timer } from "lucide-react";
import { useEffect, useState } from "react";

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

type VendorAuctionCountdownProps = {
  closesAt: string | null | undefined;
  variant?: "compact" | "prominent";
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

  useEffect(() => {
    if (!closesAt) {
      setRemainingMs(null);
      return;
    }
    const tick = () => {
      const ms = Date.parse(closesAt) - Date.now();
      setRemainingMs(ms);
      if (ms <= 0) {
        onClosed?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 1_000);
    return () => window.clearInterval(id);
  }, [closesAt, onClosed]);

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
        {closed ? "Bidding closed" : urgent ? "Bidding ends soon" : "Time left to bid"}
      </p>
    </div>
  );
}