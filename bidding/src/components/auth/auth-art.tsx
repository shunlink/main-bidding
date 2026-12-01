import { BadgeCheck, Clock3, IndianRupee, MapPin, ShieldCheck, TrendingDown, Zap } from "lucide-react";

import { FadeIn } from "@/components/motion/fade-in";

/**
 * Persona artwork for the auth split screen. The cards are illustrative product
 * vignettes, not live data.
 */
export function ClientAuthArt() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#0d0b2b] p-10 text-white xl:p-14">
      <div aria-hidden className="bg-grid mask-radial absolute inset-0 opacity-[0.35] [--foreground:#c7d2fe]" />
      <div aria-hidden className="absolute -left-24 -top-24 size-[420px] rounded-full bg-indigo-500/40 blur-[110px]" />
      <div aria-hidden className="absolute -bottom-32 right-0 size-[380px] rounded-full bg-cyan-400/25 blur-[120px]" />

      <FadeIn className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-100 backdrop-blur">
          <ShieldCheck className="size-3.5 text-cyan-300" /> For shippers & manufacturers
        </span>
        <h2 className="mt-6 max-w-md text-4xl font-semibold leading-[1.1] tracking-tight xl:text-[44px]">
          Procure freight with the precision of a{" "}
          <span className="bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text text-transparent">
            control tower.
          </span>
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-indigo-100/70">
          Publish a lane once. Verified carriers compete, you compare landed prices side by side and award in a click.
        </p>
      </FadeIn>

      <div className="relative mt-10 space-y-3">
        <FadeIn delay={0.15} className="max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between text-xs text-indigo-100/70">
            <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> Pune → Chennai</span>
            <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 font-medium text-cyan-200">4 offers</span>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { name: "Carrier A", price: "58,400", best: true },
              { name: "Carrier B", price: "61,250" },
              { name: "Carrier C", price: "63,900" },
            ].map((row) => (
              <div
                key={row.name}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${row.best ? "bg-gradient-to-r from-indigo-500/30 to-cyan-500/20 ring-1 ring-cyan-300/30" : "bg-white/[0.04]"}`}
              >
                <span className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-cyan-300" /> {row.name}
                </span>
                <span className="flex items-center gap-2 font-mono font-semibold">
                  ₹{row.price}
                  {row.best ? (
                    <span className="rounded bg-cyan-300 px-1.5 text-[10px] font-bold text-[#0d0b2b]">BEST</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </FadeIn>
        <FadeIn delay={0.3} className="ml-auto flex max-w-[260px] animate-float items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-400/20 text-emerald-300">
            <TrendingDown className="size-4" />
          </span>
          <div>
            <p className="text-xs text-indigo-100/60">Negotiated savings</p>
            <p className="text-sm font-semibold">Counter-offers in real time</p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

export function VendorAuthArt() {
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,#f5d33c_22%,transparent),transparent_55%),#ffffff] p-10 text-foreground xl:p-14">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-40" />
      <div aria-hidden className="absolute inset-y-0 right-[18%] hidden w-1 md:block">
        <div className="road-lines absolute inset-0 animate-road opacity-30" />
      </div>
      <div aria-hidden className="absolute -bottom-32 -right-16 size-[380px] rounded-full bg-[#f5d33c]/25 blur-[100px]" />

      <FadeIn className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-3 py-1 text-xs font-medium text-[#3d3410]">
          <Zap className="size-3.5 text-brand-2" /> For fleet owners & transporters
        </span>
        <h2 className="mt-6 max-w-md text-4xl font-bold leading-[1.05] tracking-tight xl:text-[46px]">
          More loads.
          <br />
          <span className="text-gradient-brand">Fewer empty miles.</span>
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          See verified loads that match your trucks, quote your price, negotiate directly and get awarded — no middlemen calls.
        </p>
      </FadeIn>

      <div className="relative mt-10 space-y-3">
        <FadeIn delay={0.15} className="max-w-sm overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
          <div className="flex items-center justify-between border-b border-border bg-brand/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#3d3410]">
            <span className="flex items-center gap-1.5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              New load match
            </span>
            <span>32 ft · SXL</span>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-3 text-sm font-semibold">
              <span>Nashik</span>
              <span className="h-px flex-1 border-t border-dashed border-brand/50" />
              <span>Bengaluru</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock3 className="size-3.5" /> Pickup tomorrow 9:00
              </span>
              <span className="flex items-center gap-1 rounded-md bg-brand px-2 py-1 font-bold text-brand-foreground">
                <IndianRupee className="size-3" /> Quote now
              </span>
            </div>
          </div>
        </FadeIn>
        <FadeIn
          delay={0.3}
          className="ml-auto flex max-w-[250px] animate-float items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-md"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-success/15 text-success">
            <BadgeCheck className="size-4" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Bid awarded</p>
            <p className="text-sm font-semibold">Trip handed to dispatch</p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
