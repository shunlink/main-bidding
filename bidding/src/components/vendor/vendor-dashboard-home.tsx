"use client";

import {
  ArrowRight,
  ChevronRight,
  CirclePlay,
  Layers,
  Route,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { AttentionAlert, FocusCta } from "@/components/motion/focus-attention";
import { StaggerList, StaggerRow } from "@/components/motion/stagger-list";
import { ShipperKpiCard } from "@/components/layout/shipper-kpi-card";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { Button } from "@/components/ui/button";
import { humanizeStatus } from "@/components/ui/status-pill";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import {
  fetchVendorMyBids,
  fetchVendorRequirements,
  fetchVendorSummary,
} from "@/features/vendor/api";
import { fetchVendorTmsPaymentsSummary, fetchVendorTmsTrips } from "@/features/vendor/tms-api";
import type { VehicleType } from "@/features/client-requirements/types";
import type {
  VendorDashboardSummary,
  VendorMyBidListItem,
  VendorRequirementListItem,
} from "@/features/vendor/types";
import { clientAssets } from "@/lib/client-assets";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type LoadTab = "ALL" | "MY_BIDS" | "CLOSING";

const CLOSED_BID_OFFERS = new Set(["WITHDRAWN", "REJECTED", "SUPERSEDED", "AWARDED"]);

function isVendorActivelyBidding(bid: VendorMyBidListItem): boolean {
  return bid.bidStatus === "ACTIVE" && !CLOSED_BID_OFFERS.has(bid.offerStatus);
}

function ErrorBanner({ message }: { message: string }) {
  return <AttentionAlert>{message}</AttentionAlert>;
}

function hoursUntil(iso: string | null | undefined) {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  return ms / (60 * 60 * 1000);
}

type VendorTmsRecentPayment = {
  netPayableInr?: number;
  status?: string;
  paidAt?: string | null;
};

function parseRecentPayments(raw: unknown[]): VendorTmsRecentPayment[] {
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      netPayableInr:
        typeof item.netPayableInr === "number"
          ? item.netPayableInr
          : Number(item.netPayableInr) || undefined,
      status: item.status != null ? String(item.status) : undefined,
      paidAt: item.paidAt != null ? String(item.paidAt) : null,
    }));
}

function earningsReceivedThisMonth(payments: VendorTmsRecentPayment[]): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return payments
    .filter((p) => p.status === "PAID" && p.paidAt)
    .reduce((sum, p) => {
      const d = new Date(p.paidAt!);
      if (d.getFullYear() !== year || d.getMonth() !== month) return sum;
      return sum + (p.netPayableInr ?? 0);
    }, 0);
}

function SectionViewAll({ href, className }: { href: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-600 transition hover:text-[#0F172A]",
        className,
      )}
    >
      View all
      <ArrowRight className="size-3.5" />
    </Link>
  );
}

export function VendorDashboardHome({ companyId }: { companyId: string }) {
  const [summary, setSummary] = useState<VendorDashboardSummary | null>(null);
  const [loads, setLoads] = useState<VendorRequirementListItem[]>([]);
  const [loadBoardTotal, setLoadBoardTotal] = useState(0);
  const [myBids, setMyBids] = useState<VendorMyBidListItem[]>([]);
  const [activeTrips, setActiveTrips] = useState<number | null>(null);
  const [paidMonthInr, setPaidMonthInr] = useState<number | null>(null);
  const [tab, setTab] = useState<LoadTab>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [bidsLoading, setBidsLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setBidsLoading(true);
      setError(null);
      const listQuery = {
        search: "",
        vehicleType: "ALL" as const,
        matchMyFleet: false,
        sortBy: "publishedAt" as const,
        sortDir: "desc" as const,
        page: 1,
        pageSize: 50,
      };
      const [summaryRes, loadsRes, bidsRes, tripsRes, payRes] = await Promise.all([
        fetchVendorSummary(companyId),
        fetchVendorRequirements(companyId, listQuery),
        fetchVendorMyBids(companyId, { page: 1, pageSize: 50, status: "ALL" }),
        fetchVendorTmsTrips(companyId),
        fetchVendorTmsPaymentsSummary(companyId),
      ]);
      setLoading(false);
      setBidsLoading(false);
      if (!summaryRes.ok) {
        setError(summaryRes.message);
        return;
      }
      setSummary(summaryRes.data);
      if (loadsRes.ok) {
        setLoads(loadsRes.data.items);
        setLoadBoardTotal(loadsRes.data.total);
      }
      if (bidsRes.ok) {
        setMyBids(bidsRes.data.items);
      }
      if (tripsRes.ok) {
        const active = tripsRes.data.items.filter(
          (t) => t.rawTripStatus && !["COMPLETED", "CANCELLED", "CLOSED"].includes(t.rawTripStatus),
        );
        setActiveTrips(active.length);
      }
      if (payRes.ok) {
        const payments = parseRecentPayments(payRes.data.recentPayments ?? []);
        setPaidMonthInr(earningsReceivedThisMonth(payments));
      }
    })();
  }, [companyId]);

  const closingSoon = useMemo(
    () =>
      loads.filter((row) => {
        const h = hoursUntil(row.auctionScheduledCloseAt);
        return h !== null && h >= 0 && h <= 48;
      }),
    [loads],
  );

  const opportunityRows = useMemo((): OpportunityTableRow[] => {
    const fromLoad = (row: VendorRequirementListItem): OpportunityTableRow => ({
      key: row.id,
      requirementId: row.id,
      route: row.routeLabel ?? compactRouteFromSummary(row.routeSummary),
      cargo:
        row.materialDescription?.trim() ||
        (/^\s*[A-Za-z]{2,5}\s*(?:→|->)\s*[A-Za-z]{2,5}\s*$/i.test(row.title) ? "—" : row.title),
      weightLabel: `${row.quantity} ${row.quantityUnit}`,
      vehicleType: row.vehicleType,
      pickupAt: row.pickupAt,
    });

    const fromBid = (bid: VendorMyBidListItem): OpportunityTableRow => ({
      key: bid.bidId,
      requirementId: bid.requirementId,
      route: bid.routeLabel,
      cargo: bid.materialDescription?.trim() || bid.requirementTitle,
      weightLabel: `${bid.quantity} ${bid.quantityUnit}`,
      vehicleType: bid.vehicleType,
      pickupAt: bid.pickupAt,
    });

    if (tab === "MY_BIDS") return myBids.map(fromBid);
    if (tab === "CLOSING") return closingSoon.map(fromLoad);

    const byRequirement = new Map<string, OpportunityTableRow>();
    for (const row of loads) {
      byRequirement.set(row.id, fromLoad(row));
    }
    for (const bid of myBids) {
      if (!byRequirement.has(bid.requirementId)) {
        byRequirement.set(bid.requirementId, fromBid(bid));
      }
    }
    return Array.from(byRequirement.values());
  }, [loads, myBids, tab, closingSoon]);

  const approved =
    summary?.onboarding.status === "APPROVED" && summary?.onboarding.companyStatus === "ACTIVE";

  const liveLoads = summary?.discovery.publishedLoads ?? 0;
  const allLoadsMergedCount = useMemo(() => {
    const ids = new Set<string>();
    for (const row of loads) ids.add(row.id);
    for (const bid of myBids) ids.add(bid.requirementId);
    return ids.size;
  }, [loads, myBids]);
  const allLoadsCount = Math.max(allLoadsMergedCount, loadBoardTotal, liveLoads);
  const activelyBiddingCount = useMemo(
    () => myBids.filter(isVendorActivelyBidding).length,
    [myBids],
  );
  const bidsBase = linkPath(`/vendor/bids?companyId=${encodeURIComponent(companyId)}`);
  const boardBase = linkPath(`/vendor/requirements?companyId=${encodeURIComponent(companyId)}`);
  const serviceLanesHref = linkPath(
    `/vendor/requirements?companyId=${encodeURIComponent(companyId)}`,
  );

  return (
    <VendorPageShell
      eyebrow="Carrier desk"
      title="More Loads. Higher Utilization."
      description="Find the right loads, quote your best rate, get awarded and keep your trucks moving."
      heroChildren={
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
          >
            <Link href={boardBase}>
              Find loads &amp; quote <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href={linkPath("/faq")}>
              <CirclePlay className="size-4" /> How it works
            </Link>
          </Button>
        </div>
      }
    >
      {error ? <ErrorBanner message={error} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ShipperKpiCard
          label="Live loads"
          value={liveLoads}
          imageSrc={clientAssets.kpiOutstandingInvoices}
          loading={loading}
          tone="amber"
          index={0}
        />
        <ShipperKpiCard
          label="Active trips"
          value={activeTrips ?? "—"}
          imageSrc={clientAssets.kpiTotalInvoices}
          loading={loading}
          tone="blue"
          index={1}
        />
        <ShipperKpiCard
          label="Earnings (MTD)"
          value={paidMonthInr != null ? formatInr(String(paidMonthInr)) : "—"}
          imageSrc={clientAssets.kpiPaidInvoices}
          loading={loading}
          tone="green"
          index={2}
        />
        <ShipperKpiCard
          label="Verification"
          value={approved ? "Approved" : humanizeStatus(summary?.onboarding.status ?? "Pending")}
          imageSrc={clientAssets.kpiAmountOutstanding}
          loading={loading}
          tone="violet"
          index={3}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-4 lg:gap-5">
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] lg:col-span-3">
          <header className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="flex shrink-0 items-center gap-2 text-lg font-semibold text-[#0F172A]">
              <Layers className="size-5 text-slate-500" strokeWidth={1.75} aria-hidden />
              Load Opportunities
            </h2>
            <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 lg:gap-3">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Load filters">
                {(
                  [
                    ["ALL", `All Loads (${allLoadsCount})`],
                    ["MY_BIDS", `My Bids (${myBids.length})`],
                    ["CLOSING", `Closing Soon (${closingSoon.length})`],
                  ] as const
                ).map(([key, label]) => {
                  const active = tab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(key)}
                      className={cn(
                        "relative rounded-full border px-3 py-1.5 text-[11px] font-semibold transition sm:px-3.5 sm:py-2 sm:text-xs",
                        active
                          ? "border-transparent text-[#0F172A]"
                          : "border-slate-200/80 bg-white text-[#0F172A] hover:bg-slate-50",
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="vendor-opportunity-tab"
                          className="absolute inset-0 rounded-full bg-[#FACC15] shadow-sm"
                          transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
                        />
                      ) : null}
                      <span className="relative">{label}</span>
                    </button>
                  );
                })}
              </div>
              <SectionViewAll href={tab === "MY_BIDS" ? bidsBase : boardBase} />
            </div>
          </header>

          <LoadOpportunitiesTable
            companyId={companyId}
            rows={opportunityRows}
            listKey={tab}
            loading={loading || (tab === "MY_BIDS" && bidsLoading)}
            emptyMessage={
              tab === "MY_BIDS"
                ? "No quotes yet. Switch to All Loads to find lanes and submit a rate."
                : "No loads in this view. Try the full load board."
            }
          />
        </section>

        <aside className="min-w-0 space-y-3 lg:col-span-1">
          <VendorActivitySummaryCard
            loading={loading || bidsLoading}
            activeBidCount={activelyBiddingCount}
            href={bidsBase}
          />
          <QuickActionCard
            href={linkPath(`/vendor/fleet?companyId=${encodeURIComponent(companyId)}`)}
            icon={<Truck className="size-[22px] stroke-[1.5]" />}
            iconTone="neutral"
            title="Add a Truck or Driver"
            body="Keep your fleet ready to bid."
          />
          <QuickActionCard
            href={serviceLanesHref}
            icon={<Route className="size-[22px] stroke-[1.75]" />}
            iconTone="accent"
            title="Manage Service Lanes"
            body="Get relevant load suggestions."
          />

          {summary && !approved ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="size-4" /> Complete verification
              </p>
              <p className="mt-1 text-xs text-amber-900/80">Finish onboarding to unlock bidding.</p>
              <Link href={linkPath("/onboarding")} className="mt-2 inline-block text-xs font-semibold text-amber-900 underline">
                Continue onboarding
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
    </VendorPageShell>
  );
}

type OpportunityTableRow = {
  key: string;
  requirementId: string;
  route: string;
  cargo: string;
  weightLabel: string;
  vehicleType: VehicleType;
  pickupAt: string;
};

function vehicleRequirementBadgeClass(vehicleType: VehicleType) {
  if (vehicleType === "CONTAINER") return "bg-violet-50 text-violet-800";
  return "bg-blue-50 text-blue-800";
}

function LoadOpportunitiesTable({
  companyId,
  rows,
  listKey,
  loading,
  emptyMessage,
}: {
  companyId: string;
  rows: OpportunityTableRow[];
  listKey: string;
  loading: boolean;
  emptyMessage: string;
}) {
  return (
    <div className="w-full min-w-0">
      <table className="w-full table-fixed text-[13px]">
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[17%]" />
          <col className="w-[11%]" />
          <col className="w-[21%]" />
          <col className="w-[12%]" />
          <col className="w-[15%]" />
        </colgroup>
        <thead>
          <tr className="bg-slate-50/90 text-left text-[11px] font-medium text-slate-500">
            <th className="px-3 py-2.5 pl-4 sm:pl-5">Route</th>
            <th className="px-2 py-2.5">Cargo</th>
            <th className="px-2 py-2.5">Weight</th>
            <th className="px-2 py-2.5">Vehicle</th>
            <th className="px-2 py-2.5">Pickup</th>
            <th className="px-3 py-2.5 pr-4 text-right sm:pr-5">
              <span className="sr-only">Action</span>
            </th>
          </tr>
        </thead>
        {loading ? (
          <tbody>
            <TableRowsSkeleton rows={4} columns={6} />
          </tbody>
        ) : rows.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500 sm:px-5">
                {emptyMessage}
              </td>
            </tr>
          </tbody>
        ) : (
          <StaggerList as="tbody" listKey={listKey}>
            {rows.map((row, index) => {
              const href = linkPath(
                `/vendor/requirements/${encodeURIComponent(row.requirementId)}?companyId=${encodeURIComponent(companyId)}`,
              );
              return (
                <StaggerRow
                  key={row.key}
                  as="tr"
                  index={index}
                  className="border-t border-slate-100 hover:bg-slate-50/60"
                >
                  <td className="px-3 py-3 pl-4 align-middle sm:pl-5">
                    <span
                      className="flex min-w-0 items-center gap-1.5 font-semibold text-[#0F172A]"
                      title={row.route}
                    >
                      <Route className="size-3.5 shrink-0 text-[#EAB308]" strokeWidth={2.25} aria-hidden />
                      <RouteSummaryInline summary={row.route} className="min-w-0" />
                    </span>
                  </td>
                  <td className="px-2 py-3 align-middle">
                    <span className="block truncate text-slate-600" title={row.cargo}>
                      {row.cargo}
                    </span>
                  </td>
                  <td className="px-2 py-3 align-middle tabular-nums text-slate-700">{row.weightLabel}</td>
                  <td className="px-2 py-3 align-middle">
                    <span
                      className={cn(
                        "inline-flex max-w-full min-w-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-tight",
                        vehicleRequirementBadgeClass(row.vehicleType),
                      )}
                      title={VEHICLE_TYPE_LABELS[row.vehicleType]}
                    >
                      <Truck className="size-3 shrink-0" strokeWidth={2} aria-hidden />
                      <span className="truncate">{VEHICLE_TYPE_LABELS[row.vehicleType]}</span>
                    </span>
                  </td>
                  <td className="px-2 py-3 align-middle">
                    <span className="block truncate tabular-nums text-slate-600" title={formatDate(row.pickupAt)}>
                      {formatDate(row.pickupAt)}
                    </span>
                  </td>
                  <td className="px-3 py-3 pr-4 text-right align-middle sm:pr-5">
                    <FocusCta>
                      <Link
                        href={href}
                        className="inline-flex max-w-full items-center justify-center gap-0.5 rounded-full bg-[#FACC15] px-2.5 py-1.5 text-[10px] font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#eab308] sm:gap-1 sm:px-3 sm:py-2 sm:text-[11px]"
                      >
                        <span className="truncate">Quote Now</span>
                        <ArrowRight className="size-3 shrink-0" aria-hidden />
                      </Link>
                    </FocusCta>
                  </td>
                </StaggerRow>
              );
            })}
          </StaggerList>
        )}
      </table>
    </div>
  );
}

function VendorActivitySummaryCard({
  loading,
  activeBidCount,
  href,
}: {
  loading: boolean;
  activeBidCount: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-[20px] bg-[#0B132B] p-5 text-white shadow-[0_8px_28px_rgba(11,19,43,0.35)] transition hover:shadow-[0_12px_32px_rgba(11,19,43,0.42)]"
    >
      <svg
        aria-hidden
        className="pointer-events-none absolute right-0 top-[42%] h-12 w-[58%] translate-y-[-50%] text-amber-400/90"
        viewBox="0 0 200 48"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 28 C40 8 80 40 120 22 S180 36 220 20"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M0 36 C50 20 100 42 150 28 S190 38 220 30"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      </svg>
      <div className="relative flex items-start justify-between gap-3">
        <Zap className="size-5 shrink-0 fill-[#FACC15] text-[#FACC15]" aria-hidden />
        <ArrowRight className="size-4 shrink-0 text-white/70 transition group-hover:translate-x-0.5 group-hover:text-white" />
      </div>
      <p className="relative mt-3 text-[15px] font-semibold tracking-tight text-white">Your Bid Activity</p>
      <div className="relative mt-8">
        {loading ? (
          <Skeleton className="h-12 w-14 bg-white/15" />
        ) : (
          <p className="text-[2.75rem] font-bold leading-none tabular-nums tracking-tight text-white">
            {activeBidCount}
          </p>
        )}
        <p className="mt-2 text-sm font-medium text-white/55">Active Bids</p>
      </div>
    </Link>
  );
}

function QuickActionCard({
  href,
  icon,
  iconTone,
  title,
  body,
}: {
  href: string;
  icon: React.ReactNode;
  iconTone: "neutral" | "accent";
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)] transition hover:border-slate-300 hover:shadow-[0_4px_16px_rgba(15,23,42,0.07)]"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl",
          iconTone === "accent" ? "text-[#EAB308]" : "text-[#0F172A]",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#0F172A]">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-500">{body}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-[#0F172A]/45 transition group-hover:text-[#0F172A]" />
    </Link>
  );
}