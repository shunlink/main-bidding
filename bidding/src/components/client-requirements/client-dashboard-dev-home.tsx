"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { ClientDashboardKpiGrid } from "@/components/client-requirements/client-dashboard-kpi-grid";
import { ClientDashboardRecentRequirements } from "@/components/client-requirements/client-dashboard-recent-requirements";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { Button } from "@/components/ui/button";
import { DEV_SAMPLE_REQUIREMENT_LIST } from "@/features/client-requirements/fixtures/dev-sample-requirements";
import { buildDashboardSummary } from "@/features/client-requirements/list-utils";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { linkPath } from "@/lib/env";

/** Fixture-backed dashboard for `/dev/client-console` (no API). */
export function ClientDashboardDevHome({ companyId }: { companyId: string }) {
  const summary = useMemo(
    () => buildDashboardSummary(DEV_SAMPLE_REQUIREMENT_LIST),
    [],
  );
  const recent = useMemo(
    () =>
      [...DEV_SAMPLE_REQUIREMENT_LIST]
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .slice(0, 5),
    [],
  );

  const base = `/client/requirements?companyId=${encodeURIComponent(companyId)}`;

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.console}
      title="Dashboard"
      description="Overview of loads, live auctions, and requirements ready to award."
      heroChildren={
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="rounded-full bg-[#f5c518] text-[#1a1400] hover:bg-[#ffd84a]"
          >
            <Link href={linkPath(base)}>
              <Plus className="size-4" /> Create requirement
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href={linkPath(base)}>View requirements</Link>
          </Button>
        </div>
      }
    >
      <ClientDashboardKpiGrid summary={summary} loading={false} />
      <ClientDashboardRecentRequirements
        companyId={companyId}
        items={recent}
        loading={false}
        viewAllHref={linkPath(base)}
      />
    </ClientPageShell>
  );
}