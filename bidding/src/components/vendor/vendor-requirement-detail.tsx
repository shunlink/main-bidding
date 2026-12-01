"use client";

import { ArrowLeft, Info, Package, Truck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { RouteVisual } from "@/components/bidding/route-visual";
import { VendorBidPanel } from "@/components/bids/vendor-bid-panel";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { fetchVendorRequirementDetail } from "@/features/vendor/api";
import type { VendorRequirementDetail } from "@/features/vendor/types";
import { formatDateTime } from "@/lib/format";

type VendorRequirementDetailViewProps = {
  companyId: string;
  requirementId: string;
  onBack?: () => void;
};

export function VendorRequirementDetailView({
  companyId,
  requirementId,
  onBack,
}: VendorRequirementDetailViewProps) {
  const [detail, setDetail] = useState<VendorRequirementDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const result = await fetchVendorRequirementDetail(companyId, requirementId);
      if (cancelled) return;
      if (!result.ok) {
        setError(result.message);
      } else {
        setError(null);
        setDetail(result.data);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId, requirementId]);

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <div className="h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
        <div className="h-36 animate-pulse rounded-2xl bg-muted" />
        <div className="h-56 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="p-6">
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error ?? "Load not found"}
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto flex max-w-5xl flex-col gap-5 p-4 lg:p-6"
    >
      <div className="min-w-0 space-y-4">
        {onBack ? (
          <button type="button" onClick={onBack} className="flex items-center gap-1 text-xs font-medium text-muted-foreground lg:hidden">
            <ArrowLeft className="size-3.5" /> Load board
          </button>
        ) : null}
        <header>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
            Posted {formatDateTime(detail.publishedAt)}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{detail.title}</h2>
        </header>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="p-5">
            <RouteVisual pickup={detail.pickup} destination={detail.destination} />
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
            <Fact label="Pickup" value={formatDateTime(detail.timing.pickupAt)} />
            <Fact label="Deliver by" value={formatDateTime(detail.timing.deliveryBy)} />
            <Fact label="Load" value={`${detail.quantity} ${detail.quantityUnit}`} />
            <Fact label="Trucks" value={detail.singleTruck ? "Single truck" : "Multiple"} />
          </dl>
        </div>
      </div>

      <VendorBidPanel
        companyId={companyId}
        requirementId={requirementId}
        auctionId={detail.auctionId}
        auctionCurrentLowestPrice={detail.auctionCurrentLowestPrice}
        auctionOpeningPhase={detail.auctionOpeningPhase}
        auctionScheduledCloseAt={detail.auctionScheduledCloseAt}
      />

      <div className="min-w-0 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoBlock icon={<Package className="size-4" />} title="Cargo">
            {detail.materialDescription}
          </InfoBlock>
          <InfoBlock icon={<Truck className="size-4" />} title={VEHICLE_TYPE_LABELS[detail.vehicleType]}>
            {detail.vehicleRequirements || "No special vehicle requirements."}
          </InfoBlock>
        </div>
        {detail.additionalInstructions ? (
          <InfoBlock icon={<Info className="size-4" />} title="Shipper instructions">
            {detail.additionalInstructions}
          </InfoBlock>
        ) : null}
      </div>
    </motion.div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card px-4 py-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold">{value}</dd>
    </div>
  );
}

function InfoBlock({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <span className="text-brand">{icon}</span> {title}
      </p>
      <p className="mt-2 text-sm leading-relaxed">{children}</p>
    </div>
  );
}
