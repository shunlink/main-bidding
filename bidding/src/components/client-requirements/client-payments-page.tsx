"use client";

import Link from "next/link";
import { Calendar, ChevronDown, Download, Receipt, Search, Wallet } from "lucide-react";
import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShipperKpiCard } from "@/components/layout/shipper-kpi-card";
import { ClientEmptyPanel } from "@/components/ui/client-empty-panel";
import { StatusPill, humanizeStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { clientAssets } from "@/lib/client-assets";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";
import { cn } from "@/lib/utils";

type PaymentRow = {
  id: string;
  paymentType: string;
  amountInr: number;
  paidAt: string;
  paymentMode: string | null;
  referenceNo: string | null;
  invoiceNumber: string | null;
  invoiceId?: string | null;
  tripLrNumber: string | null;
  indentNumber: string | null;
  notes: string | null;
};

type PaymentFilter = "ALL" | "INVOICED" | "OTHER";

const PAGE_SIZE = 10;

function parseDay(iso: string): number | null {
  const d = Date.parse(iso.slice(0, 10));
  return Number.isNaN(d) ? null : d;
}

function toneForPaymentType(type: string) {
  const upper = type.toUpperCase();
  if (upper.includes("ADVANCE")) return "brand" as const;
  if (upper.includes("REFUND") || upper.includes("CREDIT")) return "warning" as const;
  return "success" as const;
}

function downloadCsv(rows: PaymentRow[]) {
  const header = [
    "Date",
    "Amount (INR)",
    "Type",
    "Mode",
    "Reference",
    "Invoice",
    "LR",
    "Indent",
    "Notes",
  ];
  const lines = rows.map((row) =>
    [
      row.paidAt.slice(0, 10),
      String(row.amountInr),
      row.paymentType,
      row.paymentMode ?? "",
      row.referenceNo ?? "",
      row.invoiceNumber ?? "",
      row.tripLrNumber ?? "",
      row.indentNumber ?? "",
      row.notes ?? "",
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `shunlink-payments-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ClientPaymentsPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<PaymentFilter>("ALL");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [modeFilter, setModeFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [dateOpen, setDateOpen] = useState(false);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(
        withBasePath(`/api/client/companies/${encodeURIComponent(companyId)}/tms/payments`),
        { credentials: "same-origin" },
      );
      const body = await parseJsonBody<{
        items?: PaymentRow[];
        error?: { message?: string };
      }>(response);
      setLoading(false);
      if (!response.ok) {
        setError(messageFromApiBody(body, "Could not load payments", response.status));
        setItems([]);
        return;
      }
      setItems(body?.items ?? []);
    })();
  }, [companyId]);

  useEffect(() => {
    setPage(1);
  }, [filter, search, typeFilter, modeFilter, dateFrom, dateTo]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (dateRef.current && !dateRef.current.contains(event.target as Node)) {
        setDateOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const invoiced = items.filter((row) => Boolean(row.invoiceNumber || row.invoiceId));
  const other = items.filter((row) => !row.invoiceNumber && !row.invoiceId);
  const totalReceived = items.reduce((sum, row) => sum + row.amountInr, 0);

  const last30Total = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return items
      .filter((row) => Date.parse(row.paidAt) >= cutoff)
      .reduce((sum, row) => sum + row.amountInr, 0);
  }, [items]);

  const typeOptions = useMemo(() => {
    const set = new Set(items.map((row) => row.paymentType));
    return Array.from(set).sort();
  }, [items]);

  const modeOptions = useMemo(() => {
    const set = new Set(items.map((row) => row.paymentMode).filter(Boolean) as string[]);
    return Array.from(set).sort();
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = dateFrom ? Date.parse(dateFrom) : null;
    const toMs = dateTo ? Date.parse(dateTo) + 24 * 60 * 60 * 1000 - 1 : null;

    return items.filter((row) => {
      if (filter === "INVOICED" && !row.invoiceNumber && !row.invoiceId) return false;
      if (filter === "OTHER" && (row.invoiceNumber || row.invoiceId)) return false;
      if (typeFilter !== "ALL" && row.paymentType !== typeFilter) return false;
      if (modeFilter !== "ALL" && row.paymentMode !== modeFilter) return false;

      const paidMs = parseDay(row.paidAt);
      if (fromMs !== null && (paidMs === null || paidMs < fromMs)) return false;
      if (toMs !== null && (paidMs === null || paidMs > toMs)) return false;

      if (!q) return true;
      return [
        row.invoiceNumber,
        row.tripLrNumber,
        row.indentNumber,
        row.referenceNo,
        row.paymentType,
        row.paymentMode,
        row.notes,
      ]
        .filter(Boolean)
        .some((part) => String(part).toLowerCase().includes(q));
    });
  }, [items, filter, search, typeFilter, modeFilter, dateFrom, dateTo]);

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
    setTypeFilter("ALL");
    setModeFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setSearch("");
    setFilter("ALL");
  }

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.finance}
      title="Payments"
      description="Payments you have made against invoices and freight charges — as recorded by finance."
      titleIcon={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clientAssets.badgeRupee} alt="" className="size-6 object-contain" />
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ShipperKpiCard
          label="Payment transactions"
          value={items.length}
          imageSrc={clientAssets.kpiTotalInvoices}
          loading={loading}
          tone="blue"
        />
        <ShipperKpiCard
          label="Total paid"
          value={formatInr(String(totalReceived))}
          imageSrc={clientAssets.kpiPaidInvoices}
          loading={loading}
          tone="green"
        />
        <ShipperKpiCard
          label="Paid (last 30 days)"
          value={formatInr(String(last30Total))}
          imageSrc={clientAssets.kpiOutstandingInvoices}
          loading={loading}
          tone="amber"
        />
        <ShipperKpiCard
          label="Linked to invoice"
          value={invoiced.length}
          imageSrc={clientAssets.kpiAmountOutstanding}
          loading={loading}
          tone="violet"
        />
      </div>

      <p className="text-sm text-slate-600">
        These entries are <span className="font-medium text-slate-800">payments from your company</span> toward
        invoices and freight — not money paid out to you. Carrier settlements live under the vendor console.
      </p>

      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}

      {!loading && items.length === 0 && !error ? (
        <ClientEmptyPanel
          icon={<Receipt className="size-8" />}
          title="No payments on record yet"
          description="When you pay an invoice (bank transfer, UPI, cheque, etc.), finance records it here so you can reconcile against billing."
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
            {(
              [
                ["ALL", `All payments (${items.length})`, clientAssets.badgeAllInvoices],
                ["INVOICED", `Invoiced (${invoiced.length})`, clientAssets.badgePaid],
                ["OTHER", `Other (${other.length})`, clientAssets.badgeOutstanding],
              ] as const
            ).map(([key, label, badgeSrc]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40",
                  filter === key ? "bg-[#f5c518] text-[#1a1400]" : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
                placeholder="Search invoice, LR, reference…"
                aria-label="Search payments"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus-visible:border-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
              />
            </div>

            <label className="relative">
              <span className="sr-only">Payment type</span>
              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700"
              >
                <option value="ALL">Payment type</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {humanizeStatus(type)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            </label>

            <label className="relative">
              <span className="sr-only">Payment mode</span>
              <select
                value={modeFilter}
                onChange={(event) => setModeFilter(event.target.value)}
                className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700"
              >
                <option value="ALL">Mode</option>
                {modeOptions.map((mode) => (
                  <option key={mode} value={mode}>
                    {humanizeStatus(mode)}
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
              <Wallet className="size-4" />
              Reset
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 rounded-xl"
              disabled={visible.length === 0}
              onClick={() => downloadCsv(visible)}
            >
              <Download className="size-4" /> Export CSV
            </Button>
          </div>

          <div className="overflow-x-auto px-2 pb-2">
            <table className="w-full min-w-[800px] text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="px-3 py-3 font-medium">Paid on</th>
                  <th className="px-3 py-3 font-medium">Amount</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Mode</th>
                  <th className="px-3 py-3 font-medium">Reference</th>
                  <th className="px-3 py-3 font-medium">Invoice / trip</th>
                  <th className="px-3 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableRowsSkeleton rows={5} columns={7} />
                ) : pageItems.length === 0
                    ? (
                        <tr>
                          <td colSpan={7} className="px-3 py-12 text-center text-sm text-slate-500">
                            No payments match these filters.
                          </td>
                        </tr>
                      )
                    : pageItems.map((p, idx) => (
                        <motion.tr
                          key={p.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="border-t border-slate-100 hover:bg-slate-50/80"
                        >
                          <td className="px-3 py-3.5 tabular-nums text-slate-700">{formatDate(p.paidAt)}</td>
                          <td className="px-3 py-3.5 font-semibold tabular-nums text-[#0F172A]">
                            {formatInr(String(p.amountInr))}
                          </td>
                          <td className="px-3 py-3.5">
                            <StatusPill tone={toneForPaymentType(p.paymentType)}>
                              {humanizeStatus(p.paymentType)}
                            </StatusPill>
                          </td>
                          <td className="px-3 py-3.5 text-slate-600">
                            {p.paymentMode ? humanizeStatus(p.paymentMode) : "—"}
                          </td>
                          <td className="px-3 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                            {p.referenceNo ?? "—"}
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex flex-col gap-0.5 text-xs text-slate-600">
                              {p.invoiceNumber && p.invoiceId ? (
                                <Link
                                  href={linkPath(
                                    `/client/invoices/${encodeURIComponent(p.invoiceId)}?companyId=${encodeURIComponent(companyId)}`,
                                  )}
                                  className="font-medium text-[#0F172A] hover:underline"
                                >
                                  Invoice {p.invoiceNumber}
                                </Link>
                              ) : p.invoiceNumber ? (
                                <span className="font-medium tabular-nums">Invoice {p.invoiceNumber}</span>
                              ) : null}
                              {p.tripLrNumber ? (
                                <span className="tabular-nums">LR {p.tripLrNumber}</span>
                              ) : null}
                              {p.indentNumber ? (
                                <span className="tabular-nums">Indent {p.indentNumber}</span>
                              ) : null}
                              {!p.invoiceNumber && !p.tripLrNumber && !p.indentNumber ? (
                                <span className="text-slate-400">—</span>
                              ) : null}
                            </div>
                          </td>
                          <td className="max-w-[12rem] truncate px-3 py-3.5 text-xs text-slate-500" title={p.notes ?? undefined}>
                            {p.notes?.trim() || "—"}
                          </td>
                        </motion.tr>
                      ))}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4">
            <p className="text-xs font-medium text-slate-600">
              Showing{" "}
              <span className="tabular-nums text-slate-900">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of <span className="tabular-nums text-slate-900">{visible.length}</span> payments
            </p>
            <nav className="flex items-center gap-1" aria-label="Pagination">
              <PageBtn disabled={page <= 1} onClick={() => setPage(page - 1)} label="Previous page">
                ‹
              </PageBtn>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                const p = start + i;
                if (p > totalPages) return null;
                return (
                  <PageBtn key={p} active={p === page} onClick={() => setPage(p)} label={`Page ${p}`}>
                    {p}
                  </PageBtn>
                );
              })}
              <PageBtn disabled={page >= totalPages} onClick={() => setPage(page + 1)} label="Next page">
                ›
              </PageBtn>
            </nav>
          </footer>
        </div>
      )}
    </ClientPageShell>
  );
}

function PageBtn({
  children,
  disabled,
  onClick,
  active,
  label,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
  active?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-full text-sm font-semibold tabular-nums transition",
        active
          ? "bg-[#FACC15] text-[#0F172A]"
          : "text-slate-600 hover:bg-slate-100",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      {children}
    </button>
  );
}