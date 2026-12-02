import { Award, Layers, Truck } from "lucide-react";
import type { ReactNode } from "react";

import type { DashboardSummary } from "@/features/client-requirements/types";
import { clientAssets } from "@/lib/client-assets";
import { cn } from "@/lib/utils";

function RequirementsKpiCard({
  accent,
  icon,
  label,
  value,
  imageSrc,
  loading,
}: {
  accent: string;
  icon: ReactNode;
  label: string;
  value: number;
  imageSrc: string;
  loading?: boolean;
}) {
  return (
    <div className="flex min-h-[108px] items-stretch gap-4 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5">
      <div className={cn("mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg", accent)}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-[1.75rem] font-bold leading-none tabular-nums tracking-tight text-[#0F172A]">
          {loading ? <span className="text-slate-300">—</span> : value}
        </p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc}
        alt=""
        className="pointer-events-none h-[4.25rem] w-[4.25rem] shrink-0 self-center object-contain opacity-95"
      />
    </div>
  );
}

export function ClientRequirementsKpiGrid({
  summary,
  loading,
}: {
  summary: DashboardSummary | null;
  loading: boolean;
}) {
  const live =
    (summary?.byStatus.PUBLISHED ?? 0) + (summary?.byStatus.AUCTION_LIVE ?? 0);
  const ratesReady =
    (summary?.byStatus.CURATED ?? 0) + (summary?.byStatus.AUCTION_CLOSED ?? 0);
  const awarded = summary?.byStatus.AWARDED ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <RequirementsKpiCard
        accent="bg-blue-50 text-blue-600"
        icon={<Layers className="size-[18px]" strokeWidth={2} />}
        label="Total Requirements"
        value={summary?.total ?? 0}
        imageSrc={clientAssets.kpiDashboardTotalLoads}
        loading={loading}
      />
      <RequirementsKpiCard
        accent="bg-emerald-50 text-emerald-600"
        icon={<Truck className="size-[18px]" strokeWidth={2} />}
        label="Live"
        value={live}
        imageSrc={clientAssets.kpiDashboardPaid}
        loading={loading}
      />
      <RequirementsKpiCard
        accent="bg-amber-50 text-amber-700"
        icon={<Layers className="size-[18px]" strokeWidth={2} />}
        label="Rates Ready"
        value={ratesReady}
        imageSrc={clientAssets.kpiDashboardReadyToAward}
        loading={loading}
      />
      <RequirementsKpiCard
        accent="bg-violet-50 text-violet-600"
        icon={<Award className="size-[18px]" strokeWidth={2} />}
        label="Awarded"
        value={awarded}
        imageSrc={clientAssets.badgePaid}
        loading={loading}
      />
    </div>
  );
}