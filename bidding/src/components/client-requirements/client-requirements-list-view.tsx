"use client";

import {
  Calendar,
  ChevronDown,
  Package,
  Plus,
  Search,
  Truck,
  X,
} from "lucide-react";
import type { ReactNode } from "react";

import { ClientRequirementsKpiGrid } from "@/components/client-requirements/client-requirements-kpi-grid";
import { ShipperRequirementsTable } from "@/components/client-requirements/shipper-requirements-table";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type {
  DashboardSummary,
  RequirementsListQuery,
  RequirementsListResult,
  RequirementStatus,
  VehicleType,
} from "@/features/client-requirements/types";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { cn } from "@/lib/utils";

const STATUS_TABS: { value: RequirementStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PUBLISHED", label: "Live" },
  { value: "CURATED", label: "Rates Ready" },
  { value: "DRAFT", label: "Drafts" },
  { value: "AWARDED", label: "Awarded" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function visiblePageNumbers(current: number, totalPages: number, maxVisible = 5): number[] {
  if (totalPages <= 0) return [1];
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, current - half);
  const end = Math.min(totalPages, start + maxVisible - 1);
  start = Math.max(1, end - maxVisible + 1);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function tabCount(summary: DashboardSummary, tab: (typeof STATUS_TABS)[number]) {
  if (tab.value === "ALL") return summary.total;
  if (tab.value === "PUBLISHED") {
    return (summary.byStatus.PUBLISHED ?? 0) + (summary.byStatus.AUCTION_LIVE ?? 0);
  }
  if (tab.value === "CURATED") {
    return (summary.byStatus.CURATED ?? 0) + (summary.byStatus.AUCTION_CLOSED ?? 0);
  }
  return summary.byStatus[tab.value] ?? 0;
}

export function ClientRequirementsListView({
  companyId,
  summary,
  loading,
  listError,
  search,
  onSearchChange,
  query,
  onQueryChange,
  result,
  totalPages,
  onOpenCreate,
  showFormPanel,
  sheet,
}: {
  companyId: string;
  summary: DashboardSummary;
  loading: boolean;
  listError?: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  query: RequirementsListQuery;
  onQueryChange: (patch: Partial<RequirementsListQuery>) => void;
  result: RequirementsListResult;
  totalPages: number;
  onOpenCreate?: () => void;
  showFormPanel?: boolean;
  sheet?: ReactNode;
}) {
  const pageNumbers = visiblePageNumbers(result.page, totalPages);
  const start = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const end = Math.min(result.page * result.pageSize, result.total);

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.operations}
      title="Requirements"
      description="Create, manage, and track your freight requirements from publish to award."
      titleIcon={<ShellTitleIcon icon={Package} />}
      heroChildren={
        showFormPanel && onOpenCreate ? (
          <button
            type="button"
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-[0_8px_24px_-8px_rgba(250,204,21,0.55)] transition hover:bg-[#eab308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
          >
            <Plus className="size-4" />
            New requirement
          </button>
        ) : undefined
      }
      contentClassName="space-y-5"
    >
          <ClientRequirementsKpiGrid summary={summary} loading={loading} />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_TABS.map((tab) => {
                const count = tabCount(summary, tab);
                const active = query.status === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => onQueryChange({ status: tab.value, page: 1 })}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs font-medium tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50",
                      active
                        ? "bg-[#FACC15] font-semibold text-[#0F172A] shadow-sm"
                        : "border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100",
                    )}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
            {showFormPanel && onOpenCreate ? (
              <button
                type="button"
                onClick={onOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#eab308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
              >
                <Plus className="size-4" />
                New Requirement
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full md:w-[360px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search by lane, cargo, requirement ID…"
                aria-label="Search requirements"
                className="flex h-10 w-full items-center rounded-full border border-slate-200/60 bg-white/30 py-2 pl-10 pr-4 text-xs text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.02)] backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/30"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <VehicleSelect query={query} onQueryChange={onQueryChange} />
              <PickupDateRangePair query={query} onQueryChange={onQueryChange} />
            </div>
          </div>

          {listError ? (
            <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {listError}
            </p>
          ) : null}

          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
            <ShipperRequirementsTable
              companyId={companyId}
              items={result.items}
              loading={loading}
              query={query}
              onSortChange={onQueryChange}
              embedded
            />

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 md:px-6">
              <p className="text-xs font-medium text-slate-600">
                Showing{" "}
                <span className="tabular-nums text-slate-900">
                  {start}–{end}
                </span>{" "}
                of <span className="tabular-nums text-slate-900">{result.total}</span> requirements
              </p>
              <nav className="flex items-center gap-1" aria-label="Pagination">
                <PageBtn
                  disabled={result.page <= 1}
                  onClick={() => onQueryChange({ page: result.page - 1 })}
                  label="Previous page"
                >
                  ‹
                </PageBtn>
                {pageNumbers.map((p) => (
                  <PageBtn
                    key={p}
                    active={p === result.page}
                    onClick={() => onQueryChange({ page: p })}
                    label={`Page ${p}`}
                  >
                    {p}
                  </PageBtn>
                ))}
                <PageBtn
                  disabled={result.page >= totalPages}
                  onClick={() => onQueryChange({ page: result.page + 1 })}
                  label="Next page"
                >
                  ›
                </PageBtn>
              </nav>
            </footer>
          </div>

      {sheet}
      <span className="sr-only">Company {companyId}</span>
    </ClientPageShell>
  );
}

function VehicleSelect({
  query,
  onQueryChange,
}: {
  query: RequirementsListQuery;
  onQueryChange: (patch: Partial<RequirementsListQuery>) => void;
}) {
  return (
    <label className="relative inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-2 pl-3.5 pr-8 text-xs font-medium text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <Truck className="size-3.5 shrink-0 text-slate-500" aria-hidden />
      <span className="hidden sm:inline text-slate-500">Vehicle type</span>
      <select
        value={query.vehicleType}
        onChange={(e) =>
          onQueryChange({ vehicleType: e.target.value as VehicleType | "ALL", page: 1 })
        }
        className="max-w-[8rem] appearance-none cursor-pointer border-0 bg-transparent pr-1 text-xs font-medium text-slate-800 focus:outline-none"
      >
        <option value="ALL">All</option>
        {VEHICLE_TYPES.map((type) => (
          <option key={type} value={type}>
            {VEHICLE_TYPE_LABELS[type]}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
        aria-hidden
      />
    </label>
  );
}

function PickupDateRangePair({
  query,
  onQueryChange,
}: {
  query: RequirementsListQuery;
  onQueryChange: (patch: Partial<RequirementsListQuery>) => void;
}) {
  const hasRange = Boolean(query.pickupFrom || query.pickupTo);
  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      <Calendar className="size-3.5 shrink-0 text-slate-500" aria-hidden />
      <label className="inline-flex items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-500">From</span>
        <input
          type="date"
          aria-label="Pickup date from"
          value={query.pickupFrom ?? ""}
          max={query.pickupTo || undefined}
          onChange={(e) =>
            onQueryChange({
              pickupFrom: e.target.value || undefined,
              page: 1,
            })
          }
          className="cursor-pointer border-0 bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
        />
      </label>
      <span className="text-slate-300" aria-hidden>
        –
      </span>
      <label className="inline-flex items-center gap-1.5">
        <span className="text-[11px] font-medium text-slate-500">To</span>
        <input
          type="date"
          aria-label="Pickup date to"
          value={query.pickupTo ?? ""}
          min={query.pickupFrom || undefined}
          onChange={(e) =>
            onQueryChange({
              pickupTo: e.target.value || undefined,
              page: 1,
            })
          }
          className="cursor-pointer border-0 bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
        />
      </label>
      {hasRange ? (
        <button
          type="button"
          onClick={() =>
            onQueryChange({
              pickupFrom: undefined,
              pickupTo: undefined,
              page: 1,
            })
          }
          aria-label="Clear pickup date window"
          className="grid size-5 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="size-3" />
        </button>
      ) : null}
    </div>
  );
}

function PageBtn({
  children,
  active,
  disabled,
  onClick,
  label,
}: {
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-full text-xs font-medium tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50",
        active
          ? "bg-[#FACC15] font-bold text-[#0F172A] shadow-sm"
          : "text-slate-600 hover:bg-slate-100",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      {children}
    </button>
  );
}