"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  IndianRupee,
  MapPin,
  MoreVertical,
  Package,
  Search,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { StaggerRow } from "@/components/motion/stagger-list";
import { Skeleton } from "@/components/ui/skeleton";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { Button } from "@/components/ui/button";
import { fetchVendorTmsPaymentsSummary, fetchVendorTmsTrips } from "@/features/vendor/tms-api";
import type { VendorTmsTripListItem } from "@/features/vendor/tms-types";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { clientAssets } from "@/lib/client-assets";
import { HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type PayTab = "ALL" | "OUTSTANDING" | "SETTLED";

type VendorTmsRecentPayment = {
  id: string;
  tripId?: string | null;
  lrNumber?: string | null;
  paymentType?: string;
  netPayableInr?: number;
  status?: string;
  paidAt?: string | null;
};

type PaymentTableRow = {
  id: string;
  tripRef: string;
  route: string;
  subtitle?: string;
  amountInr: number;
  status: "OUTSTANDING" | "SETTLED";
  settlementDate?: string | null;
  tripId?: string | null;
};

function parseRecentPayments(raw: unknown[]): VendorTmsRecentPayment[] {
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      id: String(item.id ?? ""),
      tripId: item.tripId != null ? String(item.tripId) : null,
      lrNumber: item.lrNumber != null ? String(item.lrNumber) : null,
      paymentType: item.paymentType != null ? String(item.paymentType) : undefined,
      netPayableInr:
        typeof item.netPayableInr === "number"
          ? item.netPayableInr
          : Number(item.netPayableInr) || undefined,
      status: item.status != null ? String(item.status) : undefined,
      paidAt: item.paidAt != null ? String(item.paidAt) : null,
    }))
    .filter((row) => row.id);
}

function isPayableTrip(trip: VendorTmsTripListItem) {
  const status = (trip.rawTripStatus ?? trip.displayStatus ?? "").toUpperCase();
  if (status.includes("CANCEL") || status === "DRAFT") return false;
  return (trip.vendorRateInr ?? 0) > 0;
}

function buildPaymentRows(
  trips: VendorTmsTripListItem[],
  payments: VendorTmsRecentPayment[],
): PaymentTableRow[] {
  const paidByTrip = new Map<string, VendorTmsRecentPayment>();
  for (const payment of payments) {
    if (payment.tripId && payment.status === "PAID") {
      paidByTrip.set(payment.tripId, payment);
    }
  }

  const rows: PaymentTableRow[] = [];
  const seenPayments = new Set<string>();

  for (const trip of trips) {
    const amount = trip.vendorRateInr ?? 0;
    if (amount <= 0) continue;

    const tripRef =
      trip.indentNumber ?? trip.lrNumber ?? `IND-${trip.indentId.slice(0, 8).toUpperCase()}`;
    const route = trip.route ? compactRouteFromSummary(trip.route) : "—";
    const paid = trip.tripId ? paidByTrip.get(trip.tripId) : undefined;

    if (paid) {
      rows.push({
        id: paid.id,
        tripRef,
        route,
        subtitle: trip.clientName ?? undefined,
        amountInr: paid.netPayableInr ?? amount,
        status: "SETTLED",
        settlementDate: paid.paidAt,
        tripId: trip.tripId,
      });
      seenPayments.add(paid.id);
    } else if (isPayableTrip(trip)) {
      rows.push({
        id: `outstanding-${trip.tripId ?? trip.indentId}`,
        tripRef,
        route,
        subtitle: trip.clientName ?? undefined,
        amountInr: amount,
        status: "OUTSTANDING",
        tripId: trip.tripId,
      });
    }
  }

  for (const payment of payments) {
    if (seenPayments.has(payment.id)) continue;
    if (payment.status !== "PAID") continue;
    rows.push({
      id: payment.id,
      tripRef: payment.lrNumber ?? "Payment",
      route: "—",
      amountInr: payment.netPayableInr ?? 0,
      status: "SETTLED",
      settlementDate: payment.paidAt,
      tripId: payment.tripId,
    });
  }

  return rows.sort((a, b) => {
    if (a.status !== b.status) return a.status === "OUTSTANDING" ? -1 : 1;
    const da = a.settlementDate ? Date.parse(a.settlementDate) : 0;
    const db = b.settlementDate ? Date.parse(b.settlementDate) : 0;
    return db - da;
  });
}

function downloadStatement(rows: PaymentTableRow[]) {
  const header = ["Trip ID", "Route", "Amount (INR)", "Status", "Settlement date"];
  const lines = rows.map((row) =>
    [row.tripRef, row.route, String(row.amountInr), row.status, row.settlementDate?.slice(0, 10) ?? ""]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `shunlink-vendor-payments-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function monthTrend(rows: PaymentTableRow[]) {
  const settled = rows.filter((r) => r.status === "SETTLED" && r.settlementDate);
  const buckets = new Map<string, { amount: number; count: number }>();
  for (const row of settled) {
    const d = new Date(row.settlementDate!);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const prev = buckets.get(key) ?? { amount: 0, count: 0 };
    buckets.set(key, {
      amount: prev.amount + row.amountInr,
      count: prev.count + 1,
    });
  }
  const keys = [...buckets.keys()].sort().slice(-6);
  const maxAmount = Math.max(1, ...keys.map((k) => buckets.get(k)?.amount ?? 0));
  const maxCount = Math.max(1, ...keys.map((k) => buckets.get(k)?.count ?? 0));
  return keys.map((key) => {
    const [, month] = key.split("-");
    const label = new Date(2000, Number(month) - 1).toLocaleString("en-IN", { month: "short" });
    const entry = buckets.get(key) ?? { amount: 0, count: 0 };
    return {
      label,
      amount: entry.amount,
      count: entry.count,
      maxAmount,
      maxCount,
    };
  });
}

export function VendorPaymentsPage({ companyId }: { companyId: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tripsWarning, setTripsWarning] = useState<string | null>(null);
  const [outstandingInr, setOutstandingInr] = useState(0);
  const [paidLifetimeInr, setPaidLifetimeInr] = useState(0);
  const [rows, setRows] = useState<PaymentTableRow[]>([]);
  const [tab, setTab] = useState<PayTab>("ALL");
  const [search, setSearch] = useState("");
  const [dateWindow, setDateWindow] = useState<"30" | "90" | "ALL">("30");
  const [trendMetric, setTrendMetric] = useState<"AMOUNT" | "COUNT">("AMOUNT");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      setTripsWarning(null);
      const [summaryRes, tripsRes] = await Promise.all([
        fetchVendorTmsPaymentsSummary(companyId),
        fetchVendorTmsTrips(companyId),
      ]);
      setLoading(false);
      if (!summaryRes.ok) {
        setError(summaryRes.message);
        return;
      }
      const payments = parseRecentPayments(summaryRes.data.recentPayments ?? []);
      if (!tripsRes.ok) {
        setTripsWarning(tripsRes.message);
      }
      const trips = tripsRes.ok ? tripsRes.data.items ?? [] : [];
      setOutstandingInr(summaryRes.data.outstandingPayableInr ?? 0);
      setPaidLifetimeInr(summaryRes.data.paidLifetimeInr ?? 0);
      setRows(buildPaymentRows(trips, payments));
    })();
  }, [companyId]);

  const outstandingCount = rows.filter((r) => r.status === "OUTSTANDING").length;
  const settledCount = rows.filter((r) => r.status === "SETTLED").length;

  const filteredRows = useMemo(() => {
    let list = rows;
    if (tab === "OUTSTANDING") list = list.filter((r) => r.status === "OUTSTANDING");
    if (tab === "SETTLED") list = list.filter((r) => r.status === "SETTLED");
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          r.tripRef.toLowerCase().includes(q) ||
          r.route.toLowerCase().includes(q) ||
          (r.subtitle?.toLowerCase().includes(q) ?? false),
      );
    }
    if (dateWindow !== "ALL") {
      const days = dateWindow === "30" ? 30 : 90;
      const cutoff = Date.now() - days * 86_400_000;
      list = list.filter((r) => {
        if (r.status === "OUTSTANDING") return true;
        if (!r.settlementDate) return false;
        return Date.parse(r.settlementDate) >= cutoff;
      });
    }
    return list;
  }, [rows, tab, search, dateWindow]);

  const trend = useMemo(() => monthTrend(rows), [rows]);
  const firstOutstanding = rows.find((r) => r.status === "OUTSTANDING" && r.tripId);
  const displayOutstandingCount = outstandingCount || (outstandingInr > 0 ? 1 : 0);
  const maxTrendValue =
    trend.length === 0
      ? 0
      : trendMetric === "AMOUNT"
        ? trend[0].maxAmount
        : trend[0].maxCount;
  const yAxisTicks =
    maxTrendValue <= 0
      ? [0]
      : trendMetric === "COUNT" && maxTrendValue < 3
        ? Array.from({ length: maxTrendValue + 1 }, (_, i) => maxTrendValue - i)
        : [
            maxTrendValue,
            Math.round((maxTrendValue * 2) / 3),
            Math.round(maxTrendValue / 3),
            0,
          ];

  return (
    <VendorPageShell
      showHero={false}
      eyebrow="Payments"
      title="Payments"
      contentClassName="space-y-5"
      heroChildren={
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FEF9C3]/75 text-[#CA8A04] shadow-2xs">
            <Wallet className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Payments
            </h1>
            <p className="truncate text-xs text-slate-500">
              Outstanding and settled amounts from TMS.
            </p>
          </div>
        </div>
      }
    >
      {error ? <AttentionAlert>{error}</AttentionAlert> : null}
      {tripsWarning ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900" role="status">
          Summary loaded but trip list could not be merged: {tripsWarning}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,1fr)]">
        <div className="relative overflow-hidden rounded-3xl border border-[#0B132B]/80 bg-[#0B132B] text-white shadow-[0_20px_50px_-28px_rgba(11,19,43,0.7)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={clientAssets.bannerTruck}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[80%_54%] opacity-90 saturate-[1.06]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: HERO_NAVY_SWEEP_CARD }}
          />
          <div className="relative z-10 flex min-h-[164px] flex-col justify-between gap-5 p-6">
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-slate-200 sm:text-sm">
                <span className="grid size-6 place-items-center rounded-lg bg-[#FACC15]/20 text-[#FACC15]">
                  <Wallet className="size-3.5" />
                </span>
                Total Outstanding
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <p className="text-3xl font-bold tabular-nums tracking-tight sm:text-[2.25rem]">
                  {loading ? (
                    <Skeleton className="inline-block h-9 w-28" />
                  ) : (
                    formatInr(String(outstandingInr))
                  )}
                </p>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/15 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-xs">
                  {displayOutstandingCount} {displayOutstandingCount === 1 ? "Trip" : "Trips"}
                </span>
              </div>
            </div>

            {firstOutstanding?.tripId ? (
              <Link
                href={linkPath(
                  `/vendor/trips/${encodeURIComponent(firstOutstanding.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                )}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-md transition hover:bg-[#eab308]"
              >
                Request Payout <ArrowRight className="size-4" />
              </Link>
            ) : (
              <span className="text-xs text-white/65">
                No outstanding balance payouts pending.
              </span>
            )}
          </div>
        </div>

        <div className="relative flex min-h-[164px] flex-col justify-between overflow-hidden rounded-3xl border border-emerald-100/80 bg-gradient-to-br from-white via-[#F7FEFA] to-[#E3F9EC] p-6 shadow-[0_14px_38px_-24px_rgba(16,185,129,0.32)]">
          <svg
            aria-hidden
            viewBox="0 0 320 96"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-90"
          >
            <defs>
              <linearGradient id="settledWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M0,88 C62,84 96,74 148,54 C194,36 226,48 262,22 C282,9 302,12 320,18 L320,96 L0,96 Z"
              fill="url(#settledWaveFill)"
            />
            <path
              d="M0,88 C62,84 96,74 148,54 C194,36 226,48 262,22 C282,9 302,12 320,18"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm">
              <span className="grid size-6 place-items-center rounded-full bg-emerald-500 text-white shadow-2xs">
                <CheckCircle2 className="size-3.5" />
              </span>
              Total Settled (Lifetime)
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <p className="text-3xl font-bold tabular-nums tracking-tight text-[#0F172A] sm:text-[2.1rem]">
                {loading ? (
                  <Skeleton className="inline-block h-8 w-24" />
                ) : (
                  formatInr(String(paidLifetimeInr))
                )}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <TrendingUp className="size-3" />
                {settledCount} {settledCount === 1 ? "Paid Trip" : "Paid Trips"}
              </span>
            </div>
          </div>

          <p className="relative z-10 text-xs font-medium text-slate-500">
            Credited to registered vendor bank account
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-slate-200/80 bg-white p-1 shadow-[0_4px_18px_-12px_rgba(15,23,42,0.2)]">
          {(
            [
              ["ALL", `All Payments (${rows.length})`],
              ["OUTSTANDING", `Outstanding (${outstandingCount})`],
              ["SETTLED", `Settled (${settledCount})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                tab === key
                  ? "bg-[#FACC15] text-[#0F172A] shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter trip ID, route…"
              aria-label="Filter payments by trip ID or route"
              className="h-10 w-44 rounded-full border border-slate-200/60 bg-white/30 pl-9 pr-3 text-xs text-slate-800 shadow-2xs backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/60 focus-visible:outline-none sm:w-52"
            />
          </div>
          <div className="relative">
            <select
              aria-label="Date range"
              value={dateWindow}
              onChange={(e) => setDateWindow(e.target.value as typeof dateWindow)}
              className="h-10 appearance-none rounded-full border border-slate-200/90 bg-white py-0 pl-9 pr-8 text-xs font-semibold text-slate-700 shadow-2xs focus-visible:border-[#FACC15] focus-visible:outline-none"
            >
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="ALL">All Time</option>
            </select>
            <Calendar className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 rounded-full border-slate-200/90 bg-white px-4 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
            onClick={() => downloadStatement(filteredRows)}
            disabled={filteredRows.length === 0}
          >
            <Download className="size-3.5 text-slate-600" /> Download Statement
          </Button>
        </div>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/75 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.3)]">
        <div className="overflow-x-auto">
          <AsyncSection
            loading={loading}
            skeleton={
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                    <th className="px-5 py-3.5">Trip ID</th>
                    <th className="px-5 py-3.5">Route</th>
                    <th className="px-5 py-3.5 text-right">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Settlement Date</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <TableRowsSkeleton rows={3} columns={6} />
                </tbody>
              </table>
            }
          >
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                  <th className="px-5 py-3.5">Trip ID</th>
                  <th className="px-5 py-3.5">Route</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Settlement Date</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4">
                      <MotionEmptyState
                        icon={<Wallet className="size-7" aria-hidden />}
                        title="No payments in this view"
                        description="Adjust filters or complete trips to see settlements here."
                      />
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, index) => (
                    <StaggerRow
                      key={row.id}
                      as="tr"
                      index={index}
                      className="border-t border-slate-100 transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-[#0F172A]">
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                            <Package className="size-4" />
                          </span>
                          {row.tripRef}
                        </span>
                      </td>
                      <td className="max-w-[16rem] px-5 py-4">
                        <p className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                          <MapPin className="size-3.5 shrink-0 text-[#CA8A04]" />
                          <RouteSummaryInline summary={row.route} className="min-w-0" />
                        </p>
                        {row.subtitle ? (
                          <p className="mt-0.5 truncate pl-5 text-xs text-slate-500">
                            {row.subtitle}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-right font-bold tabular-nums text-[#0F172A]">
                        {formatInr(String(row.amountInr))}
                      </td>
                      <td className="px-5 py-4">
                        {row.status === "OUTSTANDING" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/75 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                            <span className="size-1.5 rounded-full bg-amber-500" />
                            Outstanding
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/75 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="size-3.5" /> Settled
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 tabular-nums text-slate-600">
                        {row.settlementDate ? formatDate(row.settlementDate) : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {row.status === "OUTSTANDING" && row.tripId ? (
                            <Link
                              href={linkPath(
                                `/vendor/trips/${encodeURIComponent(row.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                              )}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-4 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:bg-[#eab308]"
                            >
                              Request Payout <ArrowRight className="size-3.5" />
                            </Link>
                          ) : row.tripId ? (
                            <Link
                              href={linkPath(
                                `/vendor/trips/${encodeURIComponent(row.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                              )}
                              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                            >
                              <Eye className="size-3.5" /> View Trip
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                          <button
                            type="button"
                            onClick={() => downloadStatement([row])}
                            className="grid size-8 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            aria-label={`Download CSV for ${row.tripRef}`}
                            title="Download row statement CSV"
                          >
                            <MoreVertical className="size-4" />
                          </button>
                        </div>
                      </td>
                    </StaggerRow>
                  ))
                )}
              </tbody>
            </table>
          </AsyncSection>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.28)] sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2.5 text-base font-bold text-[#0F172A]">
              <span className="grid size-8 place-items-center rounded-xl border border-[#FACC15]/25 bg-[#FFFBEB] text-[#CA8A04]">
                <TrendingUp className="size-4" />
              </span>
              Payment Trends
            </h3>
            <div className="relative">
              <select
                aria-label="Payment trend metric"
                value={trendMetric}
                onChange={(e) => setTrendMetric(e.target.value as "AMOUNT" | "COUNT")}
                className="h-8 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3.5 pr-8 text-xs font-semibold text-slate-700 focus-visible:border-[#FACC15] focus-visible:outline-none"
              >
                <option value="AMOUNT">Settled Amount</option>
                <option value="COUNT">Settled Trips</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {trend.length === 0 ? (
            <div className="grid h-40 place-items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
              <p className="text-sm text-slate-500">
                Settled payments will appear here by month.
              </p>
            </div>
          ) : (
            <div className="flex gap-3">
              <div className="flex h-36 flex-col justify-between pb-1 text-right text-[11px] font-medium tabular-nums text-slate-400">
                {yAxisTicks.map((tick, idx) => (
                  <span key={`y-${idx}-${tick}`}>
                    {trendMetric === "AMOUNT"
                      ? tick === 0
                        ? "₹0"
                        : formatInr(String(tick))
                      : String(tick)}
                  </span>
                ))}
              </div>
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-x-0 top-0 flex h-36 flex-col justify-between">
                  {yAxisTicks.map((tick, idx) => (
                    <div key={`grid-${idx}-${tick}`} className="w-full border-b border-slate-100" />
                  ))}
                </div>
                <div className="relative z-10 flex h-36 items-end gap-2.5 px-1 sm:gap-4">
                  {trend.map((bar, idx) => {
                    const value = trendMetric === "AMOUNT" ? bar.amount : bar.count;
                    const max = Math.max(1, maxTrendValue);
                    const pct = Math.max(10, Math.round((value / max) * 100));
                    const isLatest = idx === trend.length - 1;
                    return (
                      <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <div className="flex h-full w-full items-end justify-center">
                          <div
                            className={cn(
                              "w-full max-w-[38px] rounded-t-lg transition-all",
                              isLatest
                                ? "bg-gradient-to-t from-[#FACC15] to-[#EAB308] shadow-2xs"
                                : "bg-gradient-to-t from-[#FEF3C7] to-[#FDE047]/80 hover:to-[#FACC15]",
                            )}
                            style={{ height: `${pct}%` }}
                            title={
                              trendMetric === "AMOUNT"
                                ? `${bar.label}: ${formatInr(String(bar.amount))}`
                                : `${bar.label}: ${bar.count} ${bar.count === 1 ? "trip" : "trips"}`
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center gap-2.5 px-1 sm:gap-4">
                  {trend.map((bar) => (
                    <span
                      key={bar.label}
                      className="flex-1 text-center text-[11px] font-medium text-slate-500"
                    >
                      {bar.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col justify-between rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.28)] sm:p-6">
          <h3 className="flex items-center gap-2.5 text-base font-bold text-[#0F172A]">
            <span className="grid size-8 place-items-center rounded-xl border border-[#FACC15]/25 bg-[#FFFBEB] text-[#CA8A04]">
              <Wallet className="size-4" />
            </span>
            How Payments Work?
          </h3>

          <ol className="mt-6 grid grid-cols-1 gap-4 text-center sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-start sm:gap-2">
            <li className="flex flex-col items-center gap-2">
              <span className="grid size-12 place-items-center rounded-full border border-[#FDE68A]/70 bg-[#FFFBEB] text-[#CA8A04]">
                <Truck className="size-5" />
              </span>
              <span className="text-sm font-bold text-[#0F172A]">Complete Trip</span>
              <span className="text-xs leading-relaxed text-slate-500">
                Execute the load as per TMS.
              </span>
            </li>

            <li aria-hidden className="hidden justify-center pt-4 text-slate-300 sm:flex">
              <ArrowRight className="size-4" />
            </li>

            <li className="flex flex-col items-center gap-2">
              <span className="grid size-12 place-items-center rounded-full border border-[#FDE68A]/70 bg-[#FFFBEB] text-[#CA8A04]">
                <FileText className="size-5" />
              </span>
              <span className="text-sm font-bold text-[#0F172A]">Invoice &amp; Verify</span>
              <span className="text-xs leading-relaxed text-slate-500">
                Trip is verified and approved.
              </span>
            </li>

            <li aria-hidden className="hidden justify-center pt-4 text-slate-300 sm:flex">
              <ArrowRight className="size-4" />
            </li>

            <li className="flex flex-col items-center gap-2">
              <span className="grid size-12 place-items-center rounded-full border border-[#FDE68A]/70 bg-[#FFFBEB] text-[#CA8A04]">
                <IndianRupee className="size-5" />
              </span>
              <span className="text-sm font-bold text-[#0F172A]">Get Paid</span>
              <span className="text-xs leading-relaxed text-slate-500">
                Amount is settled to your registered account.
              </span>
            </li>
          </ol>
        </section>
      </div>
    </VendorPageShell>
  );
}