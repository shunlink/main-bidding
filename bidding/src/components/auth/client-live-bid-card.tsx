import { Crown, Gavel, Truck } from "lucide-react";

import { LiveIndicator } from "@/components/motion/live-indicator";
import { cn } from "@/lib/utils";

const ILLUSTRATIVE_CLIENT_BIDS = [
  { name: "Carrier A", price: "₹58,400", lead: true },
  { name: "Carrier B", price: "₹61,250", lead: false },
  { name: "Carrier C", price: "₹63,900", lead: false },
] as const;

export function ClientLiveBidCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/20 bg-[#0a1628]/55 p-5 shadow-[0_12px_48px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl",
        className,
      )}
      aria-label="Sample shipper bidding preview"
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
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-white">Pune → Chennai</span>
        <span className="inline-flex items-center rounded-full border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
          8 Bids Received
        </span>
      </div>
      <ul className="space-y-3 text-sm">
        {ILLUSTRATIVE_CLIENT_BIDS.map((bid) => (
          <li
            key={bid.name}
            className={
              bid.lead
                ? "flex items-center justify-between gap-3 rounded-xl border-2 border-[#f5c518]/70 bg-[#f5c518]/10 px-4 py-3 shadow-[0_0_24px_-4px_rgba(245,197,24,0.35)]"
                : "flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            }
          >
            <span className="inline-flex items-center gap-2 font-medium text-white">
              {bid.lead ? (
                <Crown className="size-4 text-[#f5c518]" aria-hidden />
              ) : (
                <Truck className="size-4 text-white/45" aria-hidden />
              )}
              {bid.name}
            </span>
            <span className="font-semibold tabular-nums text-white">{bid.price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}