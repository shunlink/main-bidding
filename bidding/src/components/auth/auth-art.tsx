import { Crown, Gavel, Layers, Truck, Zap } from "lucide-react";

/**
 * Persona artwork for the auth split screen. Illustrative vignettes, not live data.
 */
const ILLUSTRATIVE_CLIENT_BIDS = [
  { name: "Carrier A", price: "₹58,400", lead: true },
  { name: "Carrier B", price: "₹61,250", lead: false },
  { name: "Carrier C", price: "₹63,900", lead: false },
] as const;

export function ClientAuthArt() {
  return (
    <div className="relative flex flex-col text-white">
      <p className="max-w-xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
        Move your freight smarter with <span className="text-[#f5c518]">ShunLink.</span>
      </p>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
        Post your freight requirements, receive competitive bids and get reliable shipment execution — all in one place.
      </p>
      <div className="mt-8 max-w-sm rounded-3xl border border-cyan-300/50 bg-[#071833]/75 p-4 shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_0_48px_-8px_rgba(56,189,248,0.85)] backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="grid size-6 place-items-center rounded-lg bg-cyan-400/15 text-cyan-200">
              <Zap className="size-3.5" />
            </span>
            Live bidding
          </span>
          <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-medium text-emerald-200">Illustrative</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <p className="text-white/85">Pune → Chennai</p>
          <span className="text-[11px] text-white/55">Sample rates</span>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {ILLUSTRATIVE_CLIENT_BIDS.map((bid) => (
            <li
              key={bid.name}
              className={
                bid.lead
                  ? "flex items-center justify-between rounded-xl border border-[#f5c518]/70 bg-[#f5c518]/10 px-3 py-2"
                  : "flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
              }
            >
              <span className="inline-flex items-center gap-2">
                {bid.lead ? <Crown className="size-3.5 text-[#f5c518]" /> : <Truck className="size-3.5 text-white/45" />}
                {bid.name}
              </span>
              <span className="font-mono font-semibold tabular-nums">{bid.price}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-8 grid max-w-lg grid-cols-3 gap-3 text-[11px] leading-snug text-white/75">
        {(
          [
            [Gavel, "Post freight requirements"],
            [Layers, "Receive competitive bids"],
            [Truck, "Reliable shipment execution"],
          ] as const
        ).map(([Icon, label]) => (
          <li key={label} className="flex flex-col items-start gap-2">
            <span className="grid size-9 place-items-center rounded-xl border border-[#f5c518]/40 bg-[#f5c518]/10 text-[#f5c518]">
              <Icon className="size-4" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VendorAuthArt() {
  return (
    <div className="relative flex flex-col text-white">
      <p className="max-w-xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
        Bid. Win. Move. with <span className="text-[#f5c518]">ShunLink.</span>
      </p>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
        A smarter freight marketplace with real-time bidding, load matching and faster trip allocation.
      </p>
      <div className="mt-8 max-w-sm rounded-3xl border border-cyan-300/45 bg-[#071833]/72 p-4 shadow-[0_0_0_1px_rgba(56,189,248,0.2),0_0_48px_-10px_rgba(250,204,21,0.45)] backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-white/90">Live Bidding</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2 py-0.5 font-medium text-emerald-200">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            Live
          </span>
        </div>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between rounded-xl border border-[#f5c518]/70 bg-[#f5c518]/12 px-3 py-2.5">
            <span className="text-white/90">Lowest Bid (L1)</span>
            <span className="font-mono text-base font-bold tabular-nums text-[#f5c518]">₹45,000</span>
          </li>
          <li className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-white/85">
            <span>Your Bid</span>
            <span className="font-mono font-semibold tabular-nums">₹46,000</span>
          </li>
        </ul>
      </div>
      <ul className="mt-8 grid max-w-lg grid-cols-3 gap-3 text-[11px] leading-snug text-white/75">
        {(
          [
            [Gavel, "Real-Time Bidding"],
            [Layers, "Smart Load Matching"],
            [Zap, "Faster Trip Allocation"],
          ] as const
        ).map(([Icon, label]) => (
          <li key={label} className="flex flex-col items-start gap-2">
            <span className="grid size-9 place-items-center rounded-xl border border-[#f5c518]/40 bg-[#f5c518]/10 text-[#f5c518]">
              <Icon className="size-4" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}