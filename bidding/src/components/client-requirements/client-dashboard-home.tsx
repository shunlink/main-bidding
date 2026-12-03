"use client";

import { ArrowRight, ExternalLink, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ClientDashboardKpiGrid } from "@/components/client-requirements/client-dashboard-kpi-grid";
import { ClientDashboardRecentRequirements } from "@/components/client-requirements/client-dashboard-recent-requirements";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { FocusCta } from "@/components/motion/focus-attention";
import { Button } from "@/components/ui/button";
import { fetchDashboardSummary, fetchRequirementsList } from "@/features/client-requirements/api";
import type { ClientRequirementListItem, DashboardSummary } from "@/features/client-requirements/types";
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
  const createHref = `${base}&new=1`;

  return (
    <ClientPageShell
      eyebrow="AI-powered freight marketplace"
      eyebrowIcon={<Sparkles className="size-3 text-[#FACC15]" aria-hidden />}
      title={
        <>
          Move your freight
          <br />
          smarter with <span className="text-[#FACC15]">ShunLink.</span>
        </>
      }
      description="Post requirements, get competitive bids from verified carriers, and move with confidence — now powered by AI."
      heroChildren={
        <div className="flex flex-wrap items-center gap-3">
          <FocusCta>
            <Button
              asChild
              variant="brand"
              size="lg"
              className="rounded-full bg-[#FACC15] px-6 font-bold text-[#0F172A] shadow-[0_12px_28px_-10px_rgba(250,204,21,0.7)] hover:bg-[#fde047]"
            >
              <Link href={linkPath(createHref)}>
                <Plus className="size-4 stroke-[2.5]" />
                Create Requirement
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </FocusCta>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-full border-white/30 bg-white/10 px-5 font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
          >
            <Link href={linkPath(base)}>
              View Requirements
              <ExternalLink className="size-3.5" aria-hidden />
            </Link>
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
