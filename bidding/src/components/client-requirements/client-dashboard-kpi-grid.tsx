import { Calendar, Package, Trophy, Truck } from "lucide-react";

import { ShipperKpiCard } from "@/components/layout/shipper-kpi-card";
import type { DashboardSummary } from "@/features/client-requirements/types";
import { clientAssets } from "@/lib/client-assets";

export function ClientDashboardKpiGrid({
  summary,
  loading,
}: {
  summary: DashboardSummary | null;
  loading: boolean;
}) {
  const curatedCount = summary?.byStatus.CURATED ?? 0;
  const liveCount =
    (summary?.byStatus.PUBLISHED ?? 0) + (summary?.byStatus.AUCTION_LIVE ?? 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <ShipperKpiCard
        label="Total Loads"
        labelIcon={Package}
        value={summary?.total ?? 0}
        imageSrc={clientAssets.kpiDashboardTotalLoads}
        loading={loading}
        tone="blue"
        index={0}
      />
      <ShipperKpiCard
        label="Live on Marketplace"
        labelIcon={Truck}
        value={liveCount}
        imageSrc={clientAssets.kpiDashboardPaid}
        loading={loading}
        tone="green"
        index={1}
      />
      <ShipperKpiCard
        label="Ready to Award"
        labelIcon={Trophy}
        value={curatedCount}
        imageSrc={clientAssets.kpiDashboardReadyToAward}
        loading={loading}
        tone="amber"
        index={2}
      />
      <ShipperKpiCard
        label="Upcoming Pickups (7D)"
        labelIcon={Calendar}
        value={summary?.upcomingPickups ?? 0}
        imageSrc={clientAssets.kpiDashboardUpcoming}
        loading={loading}
        tone="violet"
        index={3}
      />
    </div>
  );
}
