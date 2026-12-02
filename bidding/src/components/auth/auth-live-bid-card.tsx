import { Crown, Gavel, Truck } from "lucide-react";

import { LiveIndicator } from "@/components/motion/live-indicator";
import { cn } from "@/lib/utils";

/** Glass “Live Bidding” hero card — matches vendor login mock. */
export function AuthLiveBidCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/20 bg-[#0a1628]/55 p-5 shadow-[0_12px_48px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl",
        className,
      )}
      aria-label="Sample live bidding preview"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
          <Gavel className="size-4 text-[#f5c518]" aria-hidden />
          Live Bidding
        </span>
        <LiveIndicator
          label="Live"
          size="sm"
          className="border border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
        />
      </div>
      <ul className="space-y-3 text-sm">
        <li className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#f5c518]/70 bg-[#f5c518]/10 px-4 py-3 shadow-[0_0_24px_-4px_rgba(245,197,24,0.35)]">
          <span className="inline-flex items-center gap-2 font-medium text-white">
            <Crown className="size-4 text-[#f5c518]" aria-hidden />
            Lowest Bid (L1)
          </span>
          <span className="text-lg font-bold tabular-nums tracking-tight text-white">₹45,000</span>
        </li>
        <li className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <span className="inline-flex items-center gap-2 text-white/85">
            <Truck className="size-4 text-white/50" aria-hidden />
            Your Bid
          </span>
          <span className="text-lg font-semibold tabular-nums text-white">₹46,000</span>
        </li>
      </ul>
    </div>
  );
}