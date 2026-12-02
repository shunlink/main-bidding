"use client";

import { ArrowLeft, Gavel, Info, Package, Trophy, Truck } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { RouteVisual } from "@/components/bidding/route-visual";
import { VendorAuctionLevelStanding } from "@/components/bids/vendor-auction-level-standing";
import { VendorBidPanel } from "@/components/bids/vendor-bid-panel";
import { TripDetailSkeleton } from "@/components/loading/workspace-skeletons";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { fetchVendorRequirementDetail } from "@/features/vendor/api";
import type { VendorRequirementDetail } from "@/features/vendor/types";
import { clientAssets } from "@/lib/client-assets";
import { formatDateTime } from "@/lib/format";
type VendorRequirementDetailViewProps = {
  companyId: string;
  requirementId: string;
  backHref: string;
};

function formatAuctionRef(auctionId: string | null | undefined, requirementId: string) {
  const raw = (auctionId ?? requirementId).replace(/-/g, "").slice(0, 8).toUpperCase();
  return `#AUC-${raw}`;
}

export function VendorRequirementDetailView({
  companyId,
  requirementId,
  backHref,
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
      <VendorPageShell eyebrow="Auction room" title="Loading load details…" contentClassName="space-y-4">
        <TripDetailSkeleton />
      </VendorPageShell>
    );
  }

  if (error || !detail) {
    return (
      <VendorPageShell eyebrow="Auction room" title="Load unavailable" contentClassName="space-y-4">
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error ?? "Load not found"}
        </p>
        <Link href={backHref} className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F172A] hover:underline">
          <ArrowLeft className="size-4" /> Back to load board
        </Link>
      </VendorPageShell>
    );
  }

  const routeLine = [detail.pickup.city, detail.destination.city].filter(Boolean).join(" → ");
  const isAuction = Boolean(detail.auctionId);

  return (
    <VendorPageShell
      eyebrow="Auction room"
      title="Review the load, track live bids and place your quote."
      heroChildren={
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <ArrowLeft className="size-4" /> Back to load board
          </Link>
          {isAuction ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#0F172A]">
              <Gavel className="size-3.5" /> Live reverse auction
            </span>
          ) : null}
        </div>
      }
      contentClassName="space-y-5"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)] lg:items-start"
      >
        <div className="space-y-5">
          <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
            <div className="relative min-h-[200px] overflow-hidden border-b border-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clientAssets.bannerTruck}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/85 to-[#0B132B]/25" />
              <div className="relative z-10 flex min-h-[200px] flex-col justify-end gap-3 p-5 sm:p-6">
                <span className="inline-flex w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FACC15]">
                  Auction ID {formatAuctionRef(detail.auctionId, requirementId)}
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{routeLine || detail.title}</h2>
                <p className="text-sm text-slate-200">
                  {detail.title} · {detail.quantity} {detail.quantityUnit}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-px bg-slate-100 sm:grid-cols-4">
              <Fact label="Pickup" value={formatDateTime(detail.timing.pickupAt)} />
              <Fact label="Vehicle" value={detail.singleTruck ? "Single truck" : "Multiple trucks"} />
              <Fact label="Deliver by" value={formatDateTime(detail.timing.deliveryBy)} />
              <Fact label="Load" value={`${detail.quantity} ${detail.quantityUnit}`} />
            </dl>

            <div className="border-t border-slate-100 p-5">
              <RouteVisual pickup={detail.pickup} destination={detail.destination} />
            </div>
          </article>

          {isAuction && detail.auctionId ? (
            <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
                  <Trophy className="size-4 text-[#CA8A04]" /> Your bid &amp; lowest bid
                </h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                  Live update
                </span>
              </header>
              <VendorAuctionLevelStanding
                auctionId={detail.auctionId}
                vendorCompanyId={companyId}
                initialLowestPrice={detail.auctionCurrentLowestPrice}
              />
            </section>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoBlock icon={<Package className="size-4" />} title="Cargo details">
              {detail.materialDescription || "—"}
            </InfoBlock>
            <InfoBlock icon={<Truck className="size-4" />} title="Vehicle requirement">
              <span className="font-semibold text-[#0F172A]">{VEHICLE_TYPE_LABELS[detail.vehicleType]}</span>
              <p className="mt-1">{detail.vehicleRequirements || "No special requirements."}</p>
            </InfoBlock>
          </div>

          {detail.additionalInstructions ? (
            <InfoBlock icon={<Info className="size-4" />} title="Shipper instructions">
              {detail.additionalInstructions}
            </InfoBlock>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-6">
          <VendorBidPanel
            companyId={companyId}
            requirementId={requirementId}
            auctionId={detail.auctionId}
            auctionCurrentLowestPrice={detail.auctionCurrentLowestPrice}
            auctionOpeningPhase={detail.auctionOpeningPhase}
            auctionScheduledCloseAt={detail.auctionScheduledCloseAt}
            appearance="console"
            showStanding={false}
          />
        </aside>
      </motion.div>
    </VendorPageShell>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white px-4 py-3.5">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-[#0F172A]">{value || "—"}</dd>
    </div>
  );
}

function InfoBlock({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <span className="text-[#CA8A04]">{icon}</span> {title}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-slate-700">{children}</div>
    </div>
  );
}