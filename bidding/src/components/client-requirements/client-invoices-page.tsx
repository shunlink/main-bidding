"use client";

import Link from "next/link";
import {
  Calendar,
  ChevronDown,
  Download,
  FileText,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { ShipperKpiCard } from "@/components/layout/shipper-kpi-card";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { clientAssets } from "@/lib/client-assets";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";
import { cn } from "@/lib/utils";

type InvoiceRow = {
  id: string;
  invoiceNumber: string;
  tripCount: number;
  totalAmountInr: number;
  paidAmountInr: number;
  outstandingInr: number;
  issueDate: string | null;
  dueDate: string | null;
  status: string;
};

type InvoiceFilter = "ALL" | "PAID" | "OUTSTANDING";
type TripFilter = "ALL" | "HAS_TRIPS" | "NO_TRIPS";

const PAGE_SIZE = 8;

function parseDay(iso: string | null): number | null {
  if (!iso) return null;
  const d = Date.parse(iso.slice(0, 10));
  return Number.isNaN(d) ? null : d;
}

function tripRequirementLabel(count: number) {
  if (count <= 0) return "—";
  if (count === 1) return "1 trip";
  return `${count} trips`;
}

function downloadCsv(rows: InvoiceRow[]) {
  const header = ["Invoice", "Trips", "Amount (INR)", "Outstanding (INR)", "Status", "Issue date", "Due date"];
  const lines = rows.map((row) =>
    [
      row.invoiceNumber,
      String(row.tripCount),
      String(row.totalAmountInr),
      String(row.outstandingInr),
      row.status,
      row.issueDate?.slice(0, 10) ?? "",
      row.dueDate?.slice(0, 10) ?? "",
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `shunlink-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ClientInvoicesPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<InvoiceFilter>("ALL");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tripFilter, setTripFilter] = useState<TripFilter>("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [dateOpen, setDateOpen] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(
        withBasePath(`/api/client/companies/${encodeURIComponent(companyId)}/tms/invoices`),
        { credentials: "same-origin" },
      );
      const body = await parseJsonBody<{
        items?: InvoiceRow[];
        error?: { message?: string };
      }>(response);
      setLoading(false);
      if (!response.ok) {
        setError(messageFromApiBody(body, "Could not load invoices", response.status));
        setItems([]);
        return;
      }
      setItems(body?.items ?? []);
    })();
  }, [companyId]);

  useEffect(() => {
    setPage(1);
  }, [filter, search, statusFilter, tripFilter, dateFrom, dateTo]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (dateRef.current && !dateRef.current.contains(event.target as Node)) {
        setDateOpen(false);
      }
      if (menuId && !(event.target as Element).closest("[data-invoice-menu]")) {
        setMenuId(null);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuId]);

  const paid = items.filter((row) => row.outstandingInr <= 0 && row.status !== "DRAFT");
  const outstanding = items.filter((row) => row.outstandingInr > 0);
  const outstandingTotal = outstanding.reduce((sum, row) => sum + row.outstandingInr, 0);

  const statusOptions = useMemo(() => {
    const set = new Set(items.map((row) => row.status));
    return Array.from(set).sort();
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = dateFrom ? Date.parse(dateFrom) : null;
    const toMs = dateTo ? Date.parse(dateTo) + 24 * 60 * 60 * 1000 - 1 : null;

    return items.filter((row) => {
      if (filter === "PAID" && row.outstandingInr > 0) return false;
      if (filter === "OUTSTANDING" && row.outstandingInr <= 0) return false;
      if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
      if (tripFilter === "HAS_TRIPS" && row.tripCount <= 0) return false;
      if (tripFilter === "NO_TRIPS" && row.tripCount > 0) return false;

      const issueMs = parseDay(row.issueDate);
      if (fromMs !== null && (issueMs === null || issueMs < fromMs)) return false;
      if (toMs !== null && (issueMs === null || issueMs > toMs)) return false;

      if (!q) return true;
      return (
        row.invoiceNumber.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
      );
    });
  }, [items, filter, search, statusFilter, tripFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageItems = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const rangeStart = visible.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, visible.length);

  const dateLabel =
    dateFrom && dateTo
      ? `${formatDate(dateFrom)} – ${formatDate(dateTo)}`
      : dateFrom
        ? `From ${formatDate(dateFrom)}`
        : dateTo
          ? `Until ${formatDate(dateTo)}`
          : "Date range";

  function applyDatePreset(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setDateFrom(start.toISOString().slice(0, 10));
    setDateTo(end.toISOString().slice(0, 10));
    setDateOpen(false);
  }

  function resetFilters() {
    setStatusFilter("ALL");
    setTripFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setSearch("");
  }

  const pdfHref = (invoiceId: string) =>
    withBasePath(
      `/api/client/companies/${encodeURIComponent(companyId)}/tms/invoices?invoiceId=${encodeURIComponent(invoiceId)}&format=pdf`,
    );

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.finance}
      title="Invoices"
      description="Tax invoices and billing documents for your freight operations."
      titleIcon={<ShellTitleIcon icon={FileText} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ShipperKpiCard
          label="Total invoices"
          value={items.length}
          imageSrc={clientAssets.kpiTotalInvoices}
          loading={loading}
          tone="blue"
        />
        <ShipperKpiCard
          label="Paid invoices"
          value={paid.length}
          imageSrc={clientAssets.kpiPaidInvoices}
          loading={loading}
          tone="green"
        />
        <ShipperKpiCard
          label="Outstanding invoices"
          value={outstanding.length}
          imageSrc={clientAssets.kpiOutstandingInvoices}
          loading={loading}
          tone="amber"
        />
        <ShipperKpiCard
          label="Amount outstanding"
          value={formatInr(String(outstandingTotal))}
          imageSrc={clientAssets.kpiAmountOutstanding}
          loading={loading}
          tone="violet"
        />
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
          {(
            [
              ["ALL", `All invoices (${items.length})`, clientAssets.badgeAllInvoices],
              ["PAID", `Paid (${paid.length})`, clientAssets.badgePaid],
              ["OUTSTANDING", `Outstanding (${outstanding.length})`, clientAssets.badgeOutstanding],
            ] as const
          ).map(([key, label, badgeSrc]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                filter === key ? "bg-[#f5c518] text-[#1a1400]" : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- branded tab badge */}
              <img src={badgeSrc} alt="" className="size-4 object-contain" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by invoice no…"
              aria-label="Search invoices"
              className="h-10 w-full rounded-xl border border-slate-200/60 bg-white/30 pl-9 pr-3 text-sm backdrop-blur-md focus-visible:bg-white/60 focus-visible:outline-none"
            />
          </div>

          <label className="relative">
            <span className="sr-only">Trip filter</span>
            <select
              value={tripFilter}
              onChange={(event) => setTripFilter(event.target.value as TripFilter)}
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700"
            >
              <option value="ALL">Trip / requirement</option>
              <option value="HAS_TRIPS">With trips</option>
              <option value="NO_TRIPS">No trips linked</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          </label>

          <label className="relative">
            <span className="sr-only">Status filter</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700"
            >
              <option value="ALL">Status</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {humanizeStatus(status)}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          </label>

          <div className="relative" ref={dateRef}>
            <button
              type="button"
              onClick={() => setDateOpen((open) => !open)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700"
            >
              <Calendar className="size-4 text-slate-400" />
              {dateLabel}
              <ChevronDown className="size-4 text-slate-400" />
            </button>
            {dateOpen ? (
              <div className="absolute right-0 z-20 mt-2 w-[min(100vw-2rem,320px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-xs font-medium text-slate-500">
                    From
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(event) => setDateFrom(event.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
                    />
                  </label>
                  <label className="text-xs font-medium text-slate-500">
                    To
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(event) => setDateTo(event.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
                    />
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    [7, "Last 7 days"],
                    [30, "Last 30 days"],
                    [90, "Last 90 days"],
                  ].map(([days, label]) => (
                    <button
                      key={label as string}
                      type="button"
                      onClick={() => applyDatePreset(days as number)}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                    >
                      {label as string}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <Button type="button" variant="outline" size="sm" className="h-10 gap-2 rounded-xl" onClick={resetFilters}>
            {/* eslint-disable-next-line @next/next/no-img-element -- branded shipper asset */}
            <img src={clientAssets.badgeSettings} alt="" className="size-4 object-contain" />
            Filters
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 rounded-xl"
            disabled={visible.length === 0}
            onClick={() => downloadCsv(visible)}
          >
            <Download className="size-4" /> Download statement
          </Button>
        </div>

        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500">
                <th className="px-3 py-3 font-medium">Invoice no.</th>
                <th className="px-3 py-3 font-medium">Trip / requirement</th>
                <th className="px-3 py-3 font-medium">Lane</th>
                <th className="px-3 py-3 font-medium">Amount</th>
                <th className="px-3 py-3 font-medium">Outstanding</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-3 py-3 text-right font-medium"> </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableRowsSkeleton rows={5} columns={7} />
              ) : (
                pageItems.map((inv, idx) => (
                    <motion.tr
                      key={inv.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="border-t border-slate-100 hover:bg-slate-50/80"
                    >
                      <td className="px-3 py-3.5 font-medium">
                        <Link
                          href={linkPath(
                            `/client/invoices/${encodeURIComponent(inv.id)}?companyId=${encodeURIComponent(companyId)}`,
                          )}
                          className="inline-flex items-center gap-2 text-[#1a1400] hover:underline"
                        >
                          <span className="grid size-8 place-items-center rounded-lg bg-blue-50">
                            {/* eslint-disable-next-line @next/next/no-img-element -- branded shipper asset */}
                            <img src={clientAssets.iconDocumentBlue} alt="" className="size-5 object-contain" />
                          </span>
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">{tripRequirementLabel(inv.tripCount)}</td>
                      <td className="px-3 py-3.5 text-slate-400">—</td>
                      <td className="px-3 py-3.5 font-mono tabular-nums">{formatInr(String(inv.totalAmountInr))}</td>
                      <td
                        className={cn(
                          "px-3 py-3.5 font-mono tabular-nums",
                          inv.outstandingInr > 0 ? "font-semibold text-rose-600" : "text-slate-500",
                        )}
                      >
                        {formatInr(String(inv.outstandingInr))}
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusPill tone={toneForStatus(inv.status)}>{humanizeStatus(inv.status)}</StatusPill>
                      </td>
                      <td className="relative px-3 py-3.5 text-right" data-invoice-menu>
                        <button
                          type="button"
                          className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                          aria-label="Invoice actions"
                          onClick={() => setMenuId((current) => (current === inv.id ? null : inv.id))}
                        >
                          <MoreHorizontal className="size-4" />
                        </button>
                        {menuId === inv.id ? (
                          <FlowAbsoluteMenu className="right-3 top-full z-10 mt-1 w-44 rounded-xl border border-slate-200 bg-white py-1 text-left text-sm shadow-lg">
                            <Link
                              href={linkPath(
                                `/client/invoices/${encodeURIComponent(inv.id)}?companyId=${encodeURIComponent(companyId)}`,
                              )}
                              className="block px-3 py-2 hover:bg-slate-50"
                              onClick={() => setMenuId(null)}
                            >
                              View invoice
                            </Link>
                            <a
                              href={pdfHref(inv.id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block px-3 py-2 hover:bg-slate-50"
                              onClick={() => setMenuId(null)}
                            >
                              Download PDF
                            </a>
                          </FlowAbsoluteMenu>
                        ) : null}
                      </td>
                    </motion.tr>
                  ))
              )}
            </tbody>
          </table>

          {!loading && visible.length === 0 ? (
            <div className="p-4">
              <MotionEmptyState
                title="No invoices match this view"
                description="Sent invoices from TMS appear here automatically."
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing {rangeStart}–{rangeEnd} of {visible.length} invoice{visible.length === 1 ? "" : "s"}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={cn(
                  "grid size-8 place-items-center rounded-lg text-xs font-semibold",
                  page === n ? "bg-[#f5c518] text-[#1a1400]" : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {n}
              </button>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-lg"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </ClientPageShell>
  );
}

function FlowAbsoluteMenu({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("absolute", className)}>{children}</div>;
}