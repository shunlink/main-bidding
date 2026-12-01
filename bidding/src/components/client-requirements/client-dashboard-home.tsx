"use client";

import { ArrowRight, Package, Plus, Trophy, Truck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { GlowCard } from "@/components/aceternity/glow-card";
import { NumberTicker } from "@/components/aceternity/number-ticker";
import { ClientPortalHeroDecor } from "@/components/layout/portal-hero-decor";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { fetchDashboardSummary, fetchRequirementsList } from "@/features/client-requirements/api";
import type { ClientRequirementListItem, DashboardSummary } from "@/features/client-requirements/types";
import { REQUIREMENT_STATUS_LABELS } from "@/features/client-requirements/constants";
import { formatDate } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

export function ClientDashboardHome({ companyId }: { companyId: string }) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recent, setRecent] = useState<ClientRequirementListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const [summaryRes, listRes] = await Promise.all([
        fetchDashboardSummary(companyId),
        fetchRequirementsList(companyId, {
          search: "",
          status: "ALL",
          vehicleType: "ALL",
          sortBy: "updatedAt",
          sortDir: "desc",
          page: 1,
          pageSize: 5,
        }),
      ]);
      if (summaryRes.ok) setSummary(summaryRes.data);
      if (listRes.ok) setRecent(listRes.data.items);
      setLoading(false);
    })();
  }, [companyId]);

  const base = `/client/requirements?companyId=${encodeURIComponent(companyId)}`;
  const curatedCount = summary?.byStatus.CURATED ?? 0;
  const liveCount = summary?.byStatus.PUBLISHED ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-border bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklab,var(--brand)_20%,transparent),transparent_55%),var(--card)] p-7 sm:p-9"
      >
        <ClientPortalHeroDecor />
        <div className="relative max-w-xl">
          <StatusPill tone={liveCount > 0 ? "success" : "neutral"} pulse={liveCount > 0}>
            {liveCount > 0 ? `${liveCount} live on the board` : "Ready to publish lanes"}
          </StatusPill>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Shipper dashboard
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Publish lanes, compare curated carrier rates on each requirement, award loads, and track billing from one desk.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild variant="brand" size="lg" className="min-w-[200px] shadow-[0_10px_28px_-8px_#f5d33c] ring-1 ring-[#e8c030]/50">
              <Link href={linkPath(base)}>
                <Plus className="size-4" /> New requirement
              </Link>
            </Button>
            {curatedCount > 0 ? (
              <Button asChild variant="outline" size="lg">
                <Link href={linkPath(`${base}&status=CURATED`)}>
                  <Trophy className="size-4" /> Rates ready ({curatedCount})
                </Link>
              </Button>
            ) : null}
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total loads" value={summary?.total} loading={loading} icon={Package} delay={0} />
        <StatCard label="Live on board" value={liveCount} loading={loading} icon={Truck} emphasis delay={0.05} />
        <StatCard label="Ready to award" value={curatedCount} loading={loading} icon={Trophy} delay={0.1} />
        <StatCard label="Pickups (7d)" value={summary?.upcomingPickups} loading={loading} icon={Truck} delay={0.15} />
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-semibold">Recent requirements</h3>
          <Link href={linkPath(base)} className="text-xs font-medium text-brand hover:underline">
            View all
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {loading
            ? Array.from({ length: 3 }, (_, i) => (
                <li key={i} className="h-14 animate-pulse bg-muted/30" />
              ))
            : recent.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Link
                    href={linkPath(
                      `/client/requirements/${item.id}?companyId=${encodeURIComponent(companyId)}`,
                    )}
                    className="group flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition hover:-translate-y-px hover:bg-muted/40 hover:shadow-[inset_3px_0_0_0_var(--brand)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium group-hover:text-foreground">{item.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{item.routeSummary}</p>
                    </div>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {REQUIREMENT_STATUS_LABELS[item.status]}
                      <span>· {formatDate(item.pickupAt)}</span>
                      <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:text-brand" />
                    </span>
                  </Link>
                </motion.li>
              ))}
          {!loading && recent.length === 0 ? (
            <li className="px-5 py-10 text-center text-sm text-muted-foreground">
              No requirements yet. Create your first load to get started.
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  loading,
  icon: Icon,
  emphasis,
  delay = 0,
}: {
  label: string;
  value?: number;
  loading: boolean;
  icon: typeof Package;
  emphasis?: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
    >
      <GlowCard
        className={cn(
          "p-5",
          emphasis && "border-brand/30 bg-brand/[0.06]",
        )}
      >
        <div className="flex items-center gap-2 text-muted-foreground">
          <span
            className={cn(
              "grid size-9 place-items-center rounded-xl [&_svg]:size-4",
              emphasis ? "bg-brand text-brand-foreground shadow-[0_6px_16px_-8px_var(--brand)]" : "bg-muted text-brand",
            )}
          >
            <Icon />
          </span>
          <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
        </div>
        <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight">
          {loading ? (
            <span className="text-muted-foreground/40">—</span>
          ) : (
            <NumberTicker value={value ?? 0} />
          )}
        </p>
      </GlowCard>
    </motion.div>
  );
}
