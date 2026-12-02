"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ClientDashboardKpiGrid } from "@/components/client-requirements/client-dashboard-kpi-grid";
import { ClientDashboardRecentRequirements } from "@/components/client-requirements/client-dashboard-recent-requirements";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { FocusCta } from "@/components/motion/focus-attention";
import { Button } from "@/components/ui/button";
import { fetchDashboardSummary, fetchRequirementsList } from "@/features/client-requirements/api";
import type { ClientRequirementListItem, DashboardSummary } from "@/features/client-requirements/types";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { linkPath } from "@/lib/env";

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

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.console}
      title="Dashboard"
      description="Post requirements, get competitive bids from verified carriers, and move with confidence."
      heroChildren={
        <div className="flex flex-wrap gap-3">
          <FocusCta>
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
          </FocusCta>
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
      <ClientDashboardKpiGrid summary={summary} loading={loading} />
      <ClientDashboardRecentRequirements
        companyId={companyId}
        items={recent}
        loading={loading}
        viewAllHref={linkPath(base)}
      />
    </ClientPageShell>
  );
}