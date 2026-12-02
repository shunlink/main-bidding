"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  MapPinned,
  MoreHorizontal,
  Package,
  Search,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { StaggerRow } from "@/components/motion/stagger-list";
import { Skeleton } from "@/components/ui/skeleton";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { Button } from "@/components/ui/button";
import { fetchVendorTmsPaymentsSummary, fetchVendorTmsTrips } from "@/features/vendor/tms-api";
import type { VendorTmsTripListItem } from "@/features/vendor/tms-types";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { clientAssets } from "@/lib/client-assets";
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
  const buckets = new Map<string, number>();
  for (const row of settled) {
    const d = new Date(row.settlementDate!);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, (buckets.get(key) ?? 0) + row.amountInr);
  }
  const keys = [...buckets.keys()].sort().slice(-6);
  const max = Math.max(1, ...keys.map((k) => buckets.get(k) ?? 0));
  return keys.map((key) => {
    const [, month] = key.split("-");
    const label = new Date(2000, Number(month) - 1).toLocaleString("en-IN", { month: "short" });
    return { label, amount: buckets.get(key) ?? 0, max };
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

  return (
    <VendorPageShell
      eyebrow="Payments"
      title="Outstanding and settled amounts from TMS."
      titleIcon={<ShellTitleIcon icon={Wallet} />}
      contentClassName="space-y-5"
      heroChildren={
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#FACC15]">
          <Wallet className="size-3.5" /> Vendor settlements
        </span>
      }
    >
      {error ? (
        <AttentionAlert>{error}</AttentionAlert>
      ) : null}
      {tripsWarning ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
          Summary loaded but trip list could not be merged: {tripsWarning}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-3xl border border-[#0B132B] bg-[#0B132B] text-white shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={clientAssets.bannerTruck}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[76%_center] opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/88 to-[#0B132B]/35" />
          <div className="relative z-10 flex min-h-[168px] flex-col justify-between gap-4 p-6">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-[#FACC15]">
                <Wallet className="size-4" /> Total outstanding
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
                {loading ? <Skeleton className="inline-block h-8 w-24" /> : formatInr(String(outstandingInr))}
              </p>
              <span className="mt-2 inline-flex rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white/90">
                {outstandingCount || (outstandingInr > 0 ? 1 : 0)} trip
                {outstandingCount !== 1 ? "s" : ""}
              </span>
            </div>
            {firstOutstanding?.tripId ? (
              <Link
                href={linkPath(
                  `/vendor/trips/${encodeURIComponent(firstOutstanding.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                )}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#eab308]"
              >
                Request payout <ArrowRight className="size-4" />
              </Link>
            ) : (
              <span className="text-xs text-white/60">No outstanding balance payouts pending.</span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <CheckCircle2 className="size-4 text-emerald-600" /> Total settled (lifetime)
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#0F172A]">
              {loading ? <Skeleton className="inline-block h-6 w-20" /> : formatInr(String(paidLifetimeInr))}
            </p>
          </div>
          <div className="mt-4 flex items-end gap-3">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <TrendingUp className="mr-1 inline size-3" />
              Paid trips
            </span>
            <div className="flex h-12 flex-1 items-end gap-1">
              {trend.map((bar) => (
                <span
                  key={bar.label}
                  className="flex-1 rounded-t bg-[#FACC15]/35"
                  style={{ height: `${Math.max(12, (bar.amount / bar.max) * 100)}%` }}
                  title={`${bar.label}: ${formatInr(String(bar.amount))}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <header className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["ALL", `All payments (${rows.length})`],
                  ["OUTSTANDING", `Outstanding (${outstandingCount})`],
                  ["SETTLED", `Settled (${settledCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-xs font-semibold transition",
                    tab === key ? "bg-[#FACC15] text-[#0F172A]" : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <select
                  aria-label="Date range"
                  value={dateWindow}
                  onChange={(e) => setDateWindow(e.target.value as typeof dateWindow)}
                  className="h-9 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-9 pr-8 text-xs font-semibold text-slate-700"
                >
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="ALL">All time</option>
                </select>
                <Calendar className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5"
                onClick={() => downloadStatement(filteredRows)}
                disabled={filteredRows.length === 0}
              >
                <Download className="size-3.5" /> Download statement
              </Button>
            </div>
          </div>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trip ID, route…"
              className="h-10 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm focus-visible:border-[#FACC15]/50 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <AsyncSection
            loading={loading}
            skeleton={
              <table className="w-full min-w-[880px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs font-medium text-slate-500">
                    <th className="px-4 py-3">Trip ID</th>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Settlement date</th>
                    <th className="px-4 py-3 text-right">Action</th>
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
              <tr className="border-b border-slate-100 text-left text-xs font-medium text-slate-500">
                <th className="px-4 py-3">Trip ID</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Settlement date</th>
                <th className="px-4 py-3 text-right">Action</th>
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
                    )
                  : filteredRows.map((row, index) => (
                      <StaggerRow
                        key={row.id}
                        as="tr"
                        index={index}
                        className="border-t border-slate-100 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                            <span className="grid size-8 place-items-center rounded-lg bg-[#FACC15]/20 text-[#CA8A04]">
                              <Package className="size-4" />
                            </span>
                            {row.tripRef}
                          </span>
                        </td>
                        <td className="max-w-[14rem] px-4 py-3.5">
                          <p className="flex items-center gap-1.5 font-medium text-[#0F172A]">
                            <MapPinned className="size-3.5 shrink-0 text-slate-400" />
                            <span className="line-clamp-1">{row.route}</span>
                          </p>
                          {row.subtitle ? (
                            <p className="mt-0.5 truncate text-xs text-slate-500">{row.subtitle}</p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-[#0F172A]">
                          {formatInr(String(row.amountInr))}
                        </td>
                        <td className="px-4 py-3.5">
                          {row.status === "OUTSTANDING" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                              <span className="size-1.5 rounded-full bg-amber-500" /> Outstanding
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                              <CheckCircle2 className="size-3.5" /> Settled
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-slate-600">
                          {row.settlementDate ? formatDate(row.settlementDate) : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {row.status === "OUTSTANDING" && row.tripId ? (
                              <Link
                                href={linkPath(
                                  `/vendor/trips/${encodeURIComponent(row.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                                )}
                                className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#eab308]"
                              >
                                Request payout <ArrowRight className="size-3.5" />
                              </Link>
                            ) : row.tripId ? (
                              <Link
                                href={linkPath(
                                  `/vendor/trips/${encodeURIComponent(row.tripId)}?companyId=${encodeURIComponent(companyId)}`,
                                )}
                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300"
                              >
                                <Eye className="size-3.5" /> View trip
                              </Link>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                            <button
                              type="button"
                              className="grid size-8 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
                              aria-label="More actions"
                            >
                              <MoreHorizontal className="size-4" />
                            </button>
                          </div>
                        </td>
                      </StaggerRow>
                    ))}
            </tbody>
          </table>
          </AsyncSection>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#0F172A]">Payment trends</h3>
            <span className="text-xs font-medium text-slate-500">Settled amount</span>
          </div>
          <div className="flex h-40 items-end gap-2">
            {trend.length === 0 ? (
              <p className="text-sm text-slate-500">Settled payments will appear here by month.</p>
            ) : (
              trend.map((bar, idx) => (
                <div key={bar.label} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={cn(
                      "w-full rounded-t-lg",
                      idx === trend.length - 1 ? "bg-[#FACC15]" : "bg-[#FACC15]/30",
                    )}
                    style={{ height: `${Math.max(16, (bar.amount / bar.max) * 120)}px` }}
                  />
                  <span className="text-[10px] font-medium text-slate-500">{bar.label}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-[#0F172A]">How payments work</h3>
          <ol className="mt-4 space-y-4 text-sm text-slate-600">
            <li className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-[#0F172A]">
                <Truck className="size-4" />
              </span>
              <span>
                <span className="block font-semibold text-[#0F172A]">Complete trip</span>
                Execute the load and upload POD from assigned trips.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-[#0F172A]">
                <FileText className="size-4" />
              </span>
              <span>
                <span className="block font-semibold text-[#0F172A]">Invoice &amp; verify</span>
                Operations verifies delivery and approves the payable.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-[#0F172A]">
                <Wallet className="size-4" />
              </span>
              <span>
                <span className="block font-semibold text-[#0F172A]">Get paid</span>
                Settlements post to your registered vendor account in TMS.
              </span>
            </li>
          </ol>
        </section>
      </div>
    </VendorPageShell>
  );
}