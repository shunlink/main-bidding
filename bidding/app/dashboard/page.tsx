import { ArrowRight, Building2, Truck } from "lucide-react";
import Link from "next/link";

import { GlowCard } from "@/components/aceternity/glow-card";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { FadeIn } from "@/components/motion/fade-in";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { auth } from "@/lib/auth";
import { getOnboardingStatusForUser } from "@/lib/onboarding/service";

export default async function DashboardPage() {
  const session = await auth();
  const onboarding = session?.user?.id
    ? await getOnboardingStatusForUser(session.user.id)
    : [];

  return (
    <BiddingAppShell
      route="dashboard"
      pathname="/dashboard"
      title="Overview"
      description="You have both shipper and carrier access on this account."
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <FadeIn className="persona-client">
            <Link href="/client/dashboard" className="block h-full">
              <GlowCard className="h-full bg-white p-7 text-slate-900" glow="#6366f1">
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
                  <Building2 className="size-6" />
                </span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Shipper Console</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">Publish & award loads</p>
                <p className="mt-2 text-sm text-slate-600">Dashboard, requirements, carrier prices, and billing in separate pages.</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                  Open shipper dashboard <ArrowRight className="size-4" />
                </span>
              </GlowCard>
            </Link>
          </FadeIn>
          <FadeIn delay={0.08} className="persona-vendor">
            <Link href="/vendor/dashboard" className="block h-full">
              <GlowCard className="h-full bg-[#0f0f10] p-7" glow="#f59e0b">
                <div aria-hidden className="road-lines absolute inset-y-0 right-10 w-1 animate-road opacity-30" />
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-stone-950 shadow-lg shadow-amber-500/30">
                  <Truck className="size-6" />
                </span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-400">Carrier Desk</p>
                <p className="mt-1 text-2xl font-bold tracking-tight">Find loads & bid</p>
                <p className="mt-2 text-sm text-stone-400">Quote on the live load board and manage your fleet.</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                  Open carrier desk <ArrowRight className="size-4" />
                </span>
              </GlowCard>
            </Link>
          </FadeIn>
        </div>

        <FadeIn delay={0.15}>
          <section className="rounded-2xl border border-border bg-card">
            <header className="border-b border-border px-5 py-4">
              <h2 className="font-semibold">Company verification</h2>
            </header>
            <ul className="divide-y divide-border">
              {onboarding.map((row) => (
                <li key={row.membershipId} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                  <span className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                      {row.kind === "VENDOR" ? <Truck className="size-4" /> : <Building2 className="size-4" />}
                    </span>
                    <span>
                      <span className="block font-medium">{row.kind === "VENDOR" ? "Carrier" : "Shipper"} account</span>
                      <span className="block font-mono text-xs text-muted-foreground">{row.companyId}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusPill tone={toneForStatus(row.application?.status ?? "DRAFT")}>
                      {humanizeStatus(row.application?.status ?? "DRAFT")}
                    </StatusPill>
                    <StatusPill tone={row.companyStatus === "ACTIVE" ? "success" : "muted"}>
                      Company {humanizeStatus(row.companyStatus).toLowerCase()}
                    </StatusPill>
                  </span>
                  {row.application?.adminMessage ? (
                    <p className="w-full text-xs text-muted-foreground">{row.application.adminMessage}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </FadeIn>
      </div>
    </BiddingAppShell>
  );
}
