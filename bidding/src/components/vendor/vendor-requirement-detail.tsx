"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Gavel,
  Info,
  MapPin,
  Package,
  Trophy,
  Truck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { VendorAuctionLevelStanding } from "@/components/bids/vendor-auction-level-standing";
import { VendorBidPanel } from "@/components/bids/vendor-bid-panel";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { TripDetailSkeleton } from "@/components/loading/workspace-skeletons";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { fetchVendorRequirementDetail } from "@/features/vendor/api";
import type { VendorRequirementDetail } from "@/features/vendor/types";
import { clientAssets } from "@/lib/client-assets";
import { formatDateTime } from "@/lib/format";
import { HERO_BOTTOM_MIST_WHITE, HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";

type VendorRequirementDetailViewProps = {
  companyId: string;
  requirementId: string;
  backHref: string;
};

type StandingSnapshot = {
  yourStanding: { level: number; amountInr: number } | null;
  currentLowestPrice: number | null;
  auctionStatus: string;
  scheduledCloseAt?: string | null;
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
  const [standingSnapshot, setStandingSnapshot] = useState<StandingSnapshot | null>(null);
  const [standingRefreshKey, setStandingRefreshKey] = useState(0);
  const handleBidOrCloseRefresh = useCallback(() => {
    setStandingRefreshKey((k) => k + 1);
  }, []);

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

  const backControl = (
    <Link
      href={backHref}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:border-[#FACC15] hover:bg-[#FFFBEB]"
    >
      <ArrowLeft className="size-3.5" /> Back to Load Board
    </Link>
  );

  if (loading) {
    return (
      <VendorPageShell
        showHero={false}
        eyebrow="Auction room"
        title="Auction Room"
        heroChildren={backControl}
        contentClassName="space-y-5"
      >
        <TripDetailSkeleton />
      </VendorPageShell>
    );
  }

  if (error || !detail) {
    return (
      <VendorPageShell
        showHero={false}
        eyebrow="Auction room"
        title="Load unavailable"
        heroChildren={backControl}
        contentClassName="space-y-4"
      >
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error ?? "Load not found"}
        </p>
      </VendorPageShell>
    );
  }

  const routeLine = [detail.pickup.city, detail.destination.city].filter(Boolean).join(" → ");
  const isAuction = Boolean(detail.auctionId);
  const cargoLabel = detail.materialDescription?.trim() || detail.title;

  return (
    <VendorPageShell
      showHero={false}
      eyebrow="Auction room"
      title="Auction Room"
      heroChildren={backControl}
      contentClassName="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/45 bg-[#FACC15]/20 text-amber-700 shadow-2xs">
            <Gavel className="size-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[1.75rem]">
              Auction Room
            </h2>
            <p className="text-sm text-slate-600">
              Review the load details, track live bids and place your quote.
            </p>
          </div>
        </div>
        {isAuction ? (
          standingSnapshot?.auctionStatus === "CLOSED" ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs">
              Auction Closed
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/60 bg-[#FFFBEB] px-4 py-2 text-xs font-bold text-[#0F172A] shadow-2xs">
              <Zap className="size-3.5 text-[#CA8A04]" aria-hidden /> Live Reverse Auction
            </span>
          )
        ) : null}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(310px,360px)] lg:items-start"
      >
        <div className="min-w-0 space-y-5">
          <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
            <div className="relative min-h-[196px] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clientAssets.bannerTruck}
                alt=""
                className="absolute inset-0 h-full w-full object-cover object-[76%_54%] saturate-[1.06]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: HERO_NAVY_SWEEP_CARD }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                style={{ background: HERO_BOTTOM_MIST_WHITE }}
              />
              <div className="relative z-10 flex min-h-[200px] flex-col justify-end gap-2.5 p-5 pb-12 sm:p-6 sm:pb-14">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FACC15] backdrop-blur-sm">
                  Auction ID {formatAuctionRef(detail.auctionId, requirementId)}
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  <RouteSummaryInline summary={routeLine || detail.title} arrowClassName="text-white" />
                </h3>
                <p className="flex flex-wrap items-center gap-1.5 text-sm text-slate-200">
                  <span className="truncate">{cargoLabel}</span>
                  <span>
                    · {detail.quantity} {detail.quantityUnit}
                  </span>
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:items-center sm:gap-2">
                <TimelineFact
                  icon={<CalendarClock className="size-4 text-slate-500" aria-hidden />}
                  label="Pickup"
                  value={formatDateTime(detail.timing.pickupAt)}
                />
                <ArrowRight className="hidden size-3.5 text-slate-400 sm:block" aria-hidden />
                <TimelineFact
                  icon={<Truck className="size-4 text-slate-500" aria-hidden />}
                  label="Vehicle"
                  value={detail.singleTruck ? "Single truck" : "Multiple trucks"}
                />
                <ArrowRight className="hidden size-3.5 text-slate-400 sm:block" aria-hidden />
                <TimelineFact
                  icon={<MapPin className="size-4 text-slate-500" aria-hidden />}
                  label="Deliver by"
                  value={detail.timing.deliveryBy ? formatDateTime(detail.timing.deliveryBy) : "—"}
                />
                <ArrowRight className="hidden size-3.5 text-slate-400 sm:block" aria-hidden />
                <TimelineFact
                  icon={<Package className="size-4 text-slate-500" aria-hidden />}
                  label="Load"
                  value={`${detail.quantity} ${detail.quantityUnit}`}
                />
              </div>
            </div>
          </article>

          {isAuction && detail.auctionId ? (
            <section className="overflow-hidden rounded-3xl border border-[#FACC15]/55 bg-gradient-to-br from-[#FFFBEB] via-white to-amber-50/75 p-5 shadow-[0_14px_38px_-22px_rgba(234,179,8,0.42)] sm:p-6">
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
                  <Trophy className="size-4 text-[#CA8A04]" aria-hidden /> Your Bid &amp; Lowest Bid
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-2xs">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-65" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  Live Update
                </span>
              </header>
              <VendorAuctionLevelStanding
                key={standingRefreshKey}
                auctionId={detail.auctionId}
                vendorCompanyId={companyId}
                initialLowestPrice={detail.auctionCurrentLowestPrice}
                appearance="console"
                onStandingUpdate={setStandingSnapshot}
              />
            </section>
          ) : null}

          {detail.additionalInstructions ? (
            <InfoBlock icon={<Info className="size-4" />} title="Shipper Instructions">
              {detail.additionalInstructions}
            </InfoBlock>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <VendorBidPanel
            companyId={companyId}
            requirementId={requirementId}
            auctionId={detail.auctionId}
            auctionCurrentLowestPrice={detail.auctionCurrentLowestPrice}
            auctionOpeningPhase={detail.auctionOpeningPhase}
            auctionScheduledCloseAt={detail.auctionScheduledCloseAt}
            appearance="console"
            showStanding={false}
            externalStanding={standingSnapshot}
            onBidPlaced={handleBidOrCloseRefresh}
          />

          <InfoBlock icon={<Package className="size-4" />} title="Cargo Details">
            <p className="font-semibold text-[#0F172A]">{cargoLabel}</p>
            <p className="mt-1 text-xs text-slate-500">
              Quantity: {detail.quantity} {detail.quantityUnit}
            </p>
          </InfoBlock>

          <InfoBlock icon={<Truck className="size-4" />} title="Vehicle Requirement">
            <p className="font-semibold text-[#0F172A]">{VEHICLE_TYPE_LABELS[detail.vehicleType]}</p>
            <p className="mt-1 text-xs text-slate-600">
              {detail.vehicleRequirements || "No special vehicle requirements."}
            </p>
          </InfoBlock>
        </aside>
      </motion.div>
    </VendorPageShell>
  );
}

function TimelineFact({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-slate-100/80">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium text-slate-500">{label}</p>
        <p className="truncate text-xs font-bold tabular-nums text-[#0F172A]">{value || "—"}</p>
      </div>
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
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.35)]">
      <p className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
        <span className="text-slate-600">{icon}</span> {title}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-slate-700">{children}</div>
    </div>
  );
}
