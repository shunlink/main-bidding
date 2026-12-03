"use client";

import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Calendar,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Filter,
  Flame,
  LayoutGrid,
  Loader2,
  Package,
  Route,
  Search,
  Snowflake,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { VendorAuctionCountdown } from "@/components/bids/vendor-auction-countdown";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { LoadBoardRowSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { staggerDelay, transitionListItem } from "@/components/motion/tokens";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type { VehicleType } from "@/features/client-requirements/types";
import { fetchVendorRequirements } from "@/features/vendor/api";
import type {
  VendorDiscoveryListQuery,
  VendorDiscoveryListResult,
  VendorRequirementListItem,
} from "@/features/vendor/types";
import { clientAssets } from "@/lib/client-assets";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { linkPath } from "@/lib/env";
import { formatDate } from "@/lib/format";
import { HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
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

type FilterChipKey = VehicleType | "ALL" | "OPEN_TODAY";

const BOARD_FILTERS: {
  key: FilterChipKey;
  label: string;
  icon: typeof Truck;
}[] = [
  { key: "ALL", label: "All Loads", icon: Flame },
  { key: "OPEN_TODAY", label: "Open Today", icon: CalendarClock },
  { key: "CONTAINER", label: "Container", icon: Package },
  { key: "TRAILER", label: "Trailer", icon: Truck },
  { key: "TANKER", label: "Tanker", icon: Droplets },
  { key: "REFRIGERATED", label: "Refrigerated", icon: Snowflake },
  { key: "OTHER", label: "Other", icon: LayoutGrid },
];

function vehicleBadgeTone(type: VehicleType) {
  switch (type) {
    case "CONTAINER":
      return "border-violet-200/70 bg-violet-50 text-violet-700";
    case "TRAILER":
      return "border-blue-200/70 bg-blue-50 text-blue-700";
    case "TANKER":
      return "border-emerald-200/70 bg-emerald-50 text-emerald-700";
    case "REFRIGERATED":
      return "border-cyan-200/70 bg-cyan-50 text-cyan-700";
    default:
      return "border-slate-200/80 bg-slate-100 text-slate-700";
  }
}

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

/** Lively, animated Quote Now pill CTA that invites immediate carrier action. */
function LiveQuoteButton({
  onClick,
  index,
}: {
  onClick: () => void;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reduceMotion ? undefined : { scale: 1.045, y: -1 }}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      className="group/cta relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-[#0F172A] shadow-[0_10px_24px_-8px_rgba(245,158,11,0.75)] transition-shadow hover:shadow-[0_14px_28px_-8px_rgba(245,158,11,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/60"
    >
      {!reduceMotion ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/65 to-transparent"
          animate={{ x: ["-120%", "360%"] }}
          transition={{
            duration: 1.45,
            repeat: Infinity,
            repeatDelay: 2.2,
            delay: Math.min(index * 0.25, 1.2),
            ease: "easeInOut",
          }}
        />
      ) : null}
      <span className="relative z-10">Quote Now</span>
      <motion.span
        aria-hidden
        className="relative z-10 inline-flex"
        animate={reduceMotion ? undefined : { x: [0, 3.5, 0] }}
        transition={
          reduceMotion
            ? undefined
            : { duration: 1.3, repeat: Infinity, repeatDelay: 0.4, ease: "easeInOut" }
        }
      >
        <ArrowRight className="size-3.5 stroke-[2.5]" />
      </motion.span>
    </motion.button>
  );
}

export function VendorLoadBoard({ companyId }: { companyId: string }) {
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState<VendorDiscoveryListQuery>(DEFAULT_DISCOVERY_QUERY);
  const [chip, setChip] = useState<FilterChipKey>("ALL");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [closedIds, setClosedIds] = useState<Record<string, boolean>>({});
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
      showHero={false}
      eyebrow="Load board"
      title="Load Board"
      description="Live loads from verified shippers. Pick, quote your rate, negotiate and get awarded."
      contentClassName="space-y-5"
    >
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Load Board
        </h2>
        <p className="text-sm text-slate-600">
          Live loads from verified shippers. Pick, quote your rate, negotiate and get awarded.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-[#0B132B] text-white shadow-[0_18px_50px_-32px_rgba(11,19,43,0.65)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clientAssets.bannerTruck}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[76%_54%] saturate-[1.08]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: HERO_NAVY_SWEEP_CARD }}
        />
        <div className="relative z-10 px-6 py-7 sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FACC15]">
              Load board
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
              <span className="relative flex size-1.5">
                {!reduceMotion ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                ) : null}
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
              </span>
              Live auctions active
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Find the right loads for <span className="text-[#FACC15]">your fleet</span>
          </h3>
          <p className="mt-1.5 max-w-xl text-sm text-slate-200/95">
            Browse verified loads, quote your rate and keep your trucks moving.
          </p>
        </div>
      </section>

      {error ? <ErrorBanner message={error} /> : null}

      <div className="space-y-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by route, city, cargo or material…"
            aria-label="Search loads"
            className="h-11 w-full rounded-full border border-slate-200/60 bg-white/30 pl-11 pr-4 text-sm text-[#0F172A] shadow-[0_2px_10px_rgba(15,23,42,0.03)] backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="-mx-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Load filters"
          >
            {BOARD_FILTERS.map((filter) => {
              const Icon = filter.icon;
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
                    } else {
                      setQuery((prev) => ({ ...prev, vehicleType: "ALL", page: 1 }));
                    }
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50",
                    active
                      ? "bg-[#FACC15] text-[#0F172A] shadow-xs"
                      : "border border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                  )}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden />
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="relative">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden
              />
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
                className="h-9 appearance-none rounded-full border border-slate-200/80 bg-white py-0 pl-8 pr-8 text-xs font-semibold text-[#0F172A] shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/30"
              >
                <option value="publishedAt:desc">Newest First</option>
                <option value="pickupAt:asc">Pickup Soonest</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden
              />
            </div>
          </div>
        </div>
      </div>

      <AsyncSection
        loading={loading && !result}
        skeleton={
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
            <ul className="divide-y divide-slate-100">
              <LoadBoardRowSkeleton count={4} />
            </ul>
          </div>
        }
      >
        {result && items.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white px-4 py-10 shadow-sm">
            <MotionEmptyState
              icon={<Filter className="size-7" aria-hidden />}
              title="No loads match these filters"
              description="Try another vehicle type or broaden your search."
            />
          </div>
        ) : (
          <ul className="space-y-3" aria-busy={loading}>
            {items.map((item, idx) => {
              const fresh = isFreshLoad(item.publishedAt);
              const saved = Boolean(savedIds[item.id]);
              const closed = Boolean(closedIds[item.id]);
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...transitionListItem, delay: staggerDelay(idx) }}
                >
                  <div
                    className={cn(
                      "group grid grid-cols-1 gap-4 rounded-2xl border px-4 py-4 shadow-[0_8px_28px_-22px_rgba(15,23,42,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-[#FACC15]/75 hover:shadow-[0_14px_34px_-22px_rgba(250,204,21,0.35)] motion-reduce:transform-none sm:rounded-3xl sm:px-6 sm:py-4 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(150px,0.8fr)_auto] md:items-center md:gap-0",
                      fresh
                        ? "border-[#FACC15]/55 bg-gradient-to-r from-[#FEF9C3]/45 via-white to-white"
                        : "border-slate-200/80 bg-gradient-to-r from-[#FFFBEB]/55 via-white to-white",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-4 md:pr-5">
                      <span className="grid size-10 shrink-0 place-items-center text-[#EAB308] transition duration-200 group-hover:scale-105">
                        <Route className="size-6" strokeWidth={2} aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-bold tracking-tight text-[#0F172A]">
                          <RouteSummaryInline summary={listRouteLine(item)} className="min-w-0" />
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                          <Package className="size-3.5 shrink-0 text-slate-400" aria-hidden />
                          <span className="truncate">{cargoLine(item)}</span>
                          <span className="mx-1 text-slate-300" aria-hidden>
                            •
                          </span>
                          <span className="font-medium tabular-nums text-slate-600">
                            {item.quantity} {item.quantityUnit}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-3 md:border-l md:border-slate-100 md:px-5">
                      <Truck className="size-5 shrink-0 text-slate-600" strokeWidth={1.75} aria-hidden />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">Vehicle Requirement</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold",
                              vehicleBadgeTone(item.vehicleType),
                            )}
                          >
                            {VEHICLE_TYPE_LABELS[item.vehicleType]}
                          </span>
                          {item.auctionScheduledCloseAt ? (
                            <VendorAuctionCountdown
                              closesAt={item.auctionScheduledCloseAt}
                              variant="compact"
                              onClosed={() =>
                                setClosedIds((prev) =>
                                  prev[item.id] ? prev : { ...prev, [item.id]: true },
                                )
                              }
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-3 md:border-l md:border-slate-100 md:px-5">
                      <Calendar className="size-5 shrink-0 text-slate-600" strokeWidth={1.75} aria-hidden />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">Pickup Date</p>
                        <p className="mt-0.5 text-sm font-bold tabular-nums text-[#0F172A]">
                          {formatDate(item.pickupAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 md:pl-2">
                      {closed ? (
                        <span className="inline-flex cursor-not-allowed items-center rounded-full border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-500">
                          Bidding Closed
                        </span>
                      ) : (
                        <LiveQuoteButton
                          index={idx}
                          onClick={() => openRequirement(item.id)}
                        />
                      )}
                      <span className="hidden h-7 w-px bg-slate-100 sm:inline-block" aria-hidden />
                      <button
                        type="button"
                        aria-label={saved ? "Remove bookmark" : "Bookmark load"}
                        aria-pressed={saved}
                        onClick={() =>
                          setSavedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-full border transition",
                          saved
                            ? "border-[#FACC15] bg-[#FFFBEB] text-amber-700"
                            : "border-slate-200/75 bg-slate-50/80 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]",
                        )}
                      >
                        <Bookmark className={cn("size-4", saved && "fill-current")} aria-hidden />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}
      </AsyncSection>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-medium text-slate-500">
        <span className="flex items-center gap-2 tabular-nums">
          {loading && result ? <Loader2 className="size-3.5 animate-spin" /> : null}
          {displayTotal > 0
            ? `Showing ${chip === "OPEN_TODAY" ? `1–${items.length}` : `${start}–${end}`} of ${displayTotal} loads`
            : "No loads"}
        </span>
        {chip !== "OPEN_TODAY" && totalPages > 1 ? (
          <nav className="flex items-center gap-1.5" aria-label="Pagination">
            <button
              type="button"
              aria-label="Previous page"
              disabled={(result?.page ?? 1) <= 1}
              onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              className="grid size-8 place-items-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setQuery((prev) => ({ ...prev, page: pageNum }))}
                className={cn(
                  "grid size-8 place-items-center rounded-lg text-xs font-bold tabular-nums transition",
                  pageNum === result?.page
                    ? "bg-[#FACC15] text-[#0F172A] shadow-xs"
                    : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50",
                )}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={(result?.page ?? 1) >= totalPages}
              onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}
              className="grid size-8 place-items-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </nav>
        ) : null}
      </footer>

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
