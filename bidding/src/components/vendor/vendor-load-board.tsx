"use client";

import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Filter,
  Layers,
  Loader2,
  MapPinned,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { LoadBoardRowSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert, FocusCta, FocusSurface } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { staggerDelay, transitionListItem } from "@/components/motion/tokens";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VendorAuctionCountdown } from "@/components/bids/vendor-auction-countdown";
import { Button } from "@/components/ui/button";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type { VehicleType } from "@/features/client-requirements/types";
import { fetchVendorRequirements } from "@/features/vendor/api";
import type {
  VendorDiscoveryListQuery,
  VendorDiscoveryListResult,
  VendorRequirementListItem,
} from "@/features/vendor/types";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { formatDate } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

const DEFAULT_DISCOVERY_QUERY: VendorDiscoveryListQuery = {
  search: "",
  vehicleType: "ALL",
  matchMyFleet: false,
  sortBy: "publishedAt",
  sortDir: "desc",
  page: 1,
  pageSize: 12,
};

function isFreshLoad(publishedAt: string | null | undefined) {
  if (!publishedAt) return false;
  const ageMs = Date.now() - new Date(publishedAt).getTime();
  return ageMs >= 0 && ageMs < 2 * 60 * 60 * 1000;
}

function isPublishedToday(publishedAt: string | null | undefined) {
  if (!publishedAt) return false;
  const d = new Date(publishedAt);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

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

const BOARD_FILTERS: { key: VehicleType | "ALL" | "OPEN_TODAY"; label: string }[] = [
  { key: "ALL", label: "All loads" },
  { key: "OPEN_TODAY", label: "Open today" },
  { key: "CONTAINER", label: "Container" },
  { key: "TRAILER", label: "Trailer" },
  { key: "TANKER", label: "Tanker" },
  { key: "REFRIGERATED", label: "Refrigerated" },
  { key: "OTHER", label: "Other" },
];

function isRouteLikeTitle(title: string) {
  return /^\s*[A-Za-z]{2,5}\s*(?:→|->)\s*[A-Za-z]{2,5}\s*$/i.test(title.trim());
}

function listRouteLine(item: VendorRequirementListItem) {
  if (item.routeLabel?.trim()) return item.routeLabel;
  return compactRouteFromSummary(item.routeSummary);
}

function cargoLine(item: VendorRequirementListItem) {
  if (item.materialDescription?.trim()) return item.materialDescription.trim();
  if (item.title && !isRouteLikeTitle(item.title)) return item.title;
  return "Cargo details pending";
}

function ErrorBanner({ message }: { message: string }) {
  return <AttentionAlert>{message}</AttentionAlert>;
}

export function VendorLoadBoard({ companyId }: { companyId: string }) {
  const [query, setQuery] = useState<VendorDiscoveryListQuery>(DEFAULT_DISCOVERY_QUERY);
  const [chip, setChip] = useState<VehicleType | "ALL" | "OPEN_TODAY">("ALL");
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<VendorDiscoveryListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const openRequirement = useCallback(
    (id: string) => {
      router.push(
        linkPath(`/vendor/requirements/${id}?companyId=${encodeURIComponent(companyId)}`),
      );
    },
    [companyId, router],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const vehicleType = chip === "OPEN_TODAY" ? "ALL" : chip;
      const response = await fetchVendorRequirements(companyId, { ...query, vehicleType });
      if (cancelled) return;
      setLoading(false);
      if (!response.ok) {
        setError(response.message);
        return;
      }
      setError(null);
      setResult(response.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId, query, chip]);

  useEffect(() => {
    if (search === query.search) return;
    const id = window.setTimeout(() => setQuery((prev) => ({ ...prev, search, page: 1 })), 300);
    return () => window.clearTimeout(id);
  }, [search, query.search]);

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;
  const pageNumbers = visiblePageNumbers(result?.page ?? 1, totalPages);

  const items = useMemo(() => {
    if (!result) return [];
    if (chip !== "OPEN_TODAY") return result.items;
    return result.items.filter((row) => isPublishedToday(row.publishedAt));
  }, [result, chip]);

  const start = result && result.total > 0 ? (result.page - 1) * result.pageSize + 1 : 0;
  const end = result ? Math.min(result.page * result.pageSize, result.total) : 0;
  const displayTotal = chip === "OPEN_TODAY" ? items.length : (result?.total ?? 0);

  return (
    <VendorPageShell
      eyebrow="Load board"
      title="Find the right loads for your fleet."
      description="Live loads from verified shippers. Pick, quote your rate, negotiate and get awarded."
      contentClassName="space-y-5"
    >
      {error ? <ErrorBanner message={error} /> : null}

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search route, city, cargo or material…"
              aria-label="Search loads"
              className="h-11 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus-visible:border-[#FACC15]/50 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
            />
          </div>

          <div className="mt-3 flex min-w-0 items-center gap-2 sm:gap-3">
            <div
              className="-mx-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label="Load filters"
            >
              {BOARD_FILTERS.map((filter) => {
                const active = chip === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setChip(filter.key);
                      if (filter.key !== "OPEN_TODAY" && filter.key !== "ALL") {
                        setQuery((prev) => ({
                          ...prev,
                          vehicleType: filter.key as VehicleType,
                          page: 1,
                        }));
                      } else if (filter.key === "ALL") {
                        setQuery((prev) => ({ ...prev, vehicleType: "ALL", page: 1 }));
                      } else {
                        setQuery((prev) => ({ ...prev, vehicleType: "ALL", page: 1 }));
                      }
                    }}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                      active
                        ? "bg-[#FACC15] text-[#0F172A]"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                    )}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-600">
              <Layers className="hidden size-3.5 text-slate-400 sm:block" aria-hidden />
              <div className="relative">
                <select
                  aria-label="Sort loads"
                  value={`${query.sortBy}:${query.sortDir}`}
                  onChange={(event) => {
                    const [sortBy, sortDir] = event.target.value.split(":") as [
                      VendorDiscoveryListQuery["sortBy"],
                      VendorDiscoveryListQuery["sortDir"],
                    ];
                    setQuery((prev) => ({ ...prev, sortBy, sortDir, page: 1 }));
                  }}
                  className="h-9 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3 pr-8 text-xs font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/30"
                >
                  <option value="publishedAt:desc">Newest first</option>
                  <option value="pickupAt:asc">Pickup soonest</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" aria-hidden />
              </div>
            </div>
          </div>
        </div>

        <AsyncSection
          loading={loading && !result}
          skeleton={<ul className="divide-y divide-slate-100"><LoadBoardRowSkeleton count={4} /></ul>}
        >
          <ul className="divide-y divide-slate-100" aria-busy={loading}>
            {items.map((item, idx) => {
                const fresh = isFreshLoad(item.publishedAt);
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...transitionListItem, delay: staggerDelay(idx) }}
                  >
                    <FocusSurface active={fresh} className={cn(fresh && "bg-[#FFFBEB]/40")}>
                    <div
                      className={cn(
                        "grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto_minmax(0,auto)] sm:items-center sm:gap-x-4 sm:gap-y-2 sm:px-5",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-[#0F172A]">
                          <MapPinned className="size-4 shrink-0 text-slate-400" />
                          <span className="line-clamp-1">{listRouteLine(item)}</span>
                        </p>
                        <p className="mt-0.5 truncate text-sm text-slate-600">{cargoLine(item)}</p>
                        <p className="mt-1 text-xs font-medium tabular-nums text-slate-500">
                          {item.quantity} {item.quantityUnit}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                            item.vehicleType === "CONTAINER"
                              ? "bg-violet-50 text-violet-800"
                              : "bg-blue-50 text-blue-800",
                          )}
                        >
                          {VEHICLE_TYPE_LABELS[item.vehicleType]}
                        </span>
                        {item.auctionScheduledCloseAt ? (
                          <VendorAuctionCountdown closesAt={item.auctionScheduledCloseAt} variant="compact" />
                        ) : null}
                      </div>

                      <motion.span
                        layout
                        className="flex items-center gap-1.5 text-sm font-medium text-slate-600"
                      >
                        <Calendar className="size-3.5 shrink-0 text-slate-400" />
                        {formatDate(item.pickupAt)}
                      </motion.span>

                      <div className="flex items-center justify-end gap-2 sm:col-span-1">
                        <FocusCta highlight={fresh}>
                          <button
                            type="button"
                            onClick={() => openRequirement(item.id)}
                            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#FACC15] px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#eab308]"
                          >
                            Quote now <ArrowRight className="size-3.5" />
                          </button>
                        </FocusCta>
                      </div>
                    </div>
                    </FocusSurface>
                  </motion.li>
                );
              })}
            {result && items.length === 0 ? (
              <li className="px-4 py-8">
                <MotionEmptyState
                  icon={<Filter className="size-7" aria-hidden />}
                  title="No loads match these filters"
                  description="Try another vehicle type or search term."
                />
              </li>
            ) : null}
          </ul>
        </AsyncSection>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3.5 text-xs text-slate-500 sm:px-5">
          <span className="flex items-center gap-2">
            {loading && result ? <Loader2 className="size-3.5 animate-spin" /> : null}
            {displayTotal > 0
              ? `Showing ${chip === "OPEN_TODAY" ? `1–${items.length}` : `${start}–${end}`} of ${displayTotal} loads`
              : "No loads"}
          </span>
          {chip !== "OPEN_TODAY" && totalPages > 1 ? (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="h-8 rounded-full px-2.5 text-xs"
                disabled={(result?.page ?? 1) <= 1}
                onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              >
                Prev
              </Button>
              {pageNumbers.map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setQuery((prev) => ({ ...prev, page: pageNum }))}
                  className={cn(
                    "grid size-8 place-items-center rounded-full text-xs font-semibold transition",
                    pageNum === result?.page
                      ? "bg-[#FACC15] text-[#0F172A]"
                      : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  {pageNum}
                </button>
              ))}
              <Button
                size="sm"
                variant="ghost"
                className="h-8 rounded-full px-2.5 text-xs"
                disabled={(result?.page ?? 1) >= totalPages}
                onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </Button>
            </div>
          ) : null}
        </footer>
      </section>

      <p className="text-center text-xs text-slate-500">
        Need more lanes?{" "}
        <Link href={linkPath("/vendor/fleet")} className="font-semibold text-[#0F172A] hover:underline">
          Update your fleet profile
        </Link>{" "}
        for better matching.
      </p>
    </VendorPageShell>
  );
}