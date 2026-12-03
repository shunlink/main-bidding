import { ShipperKpiCard } from "@/components/layout/shipper-kpi-card";
import type { DashboardSummary } from "@/features/client-requirements/types";
import { clientAssets } from "@/lib/client-assets";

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
      <ShipperKpiCard
        label="Total Requirements"
        value={summary?.total ?? 0}
        imageSrc={clientAssets.kpiDashboardTotalLoads}
        loading={loading}
        tone="blue"
        index={0}
      />
      <ShipperKpiCard
        label="Live"
        value={live}
        imageSrc={clientAssets.kpiDashboardPaid}
        loading={loading}
        tone="green"
        index={1}
      />
      <ShipperKpiCard
        label="Rates Ready"
        value={ratesReady}
        imageSrc={clientAssets.kpiDashboardReadyToAward}
        loading={loading}
        tone="amber"
        index={2}
      />
      <ShipperKpiCard
        label="Awarded"
        value={awarded}
        imageSrc={clientAssets.badgePaid}
        loading={loading}
        tone="violet"
        index={3}
      />
    </div>
  );
}