"use client";

import { CalendarCheck2, ChevronDown, ChevronRight, Package } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { TripCardSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VendorTripProgressStepper } from "@/components/vendor/vendor-trip-progress-stepper";
import { fetchVendorTmsTrips } from "@/features/vendor/tms-api";
import type { VendorTmsTripListItem } from "@/features/vendor/tms-types";
import { clientAssets } from "@/lib/client-assets";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { HERO_BOTTOM_MIST_CANVAS } from "@/lib/hero-gradients";
import { formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type TripTab = "ALL" | "IN_PROGRESS" | "COMPLETED";
type SortKey = "newest" | "route";
type StatusTone = "completed" | "dispatched" | "in_progress";

function tripProgressIndex(item: VendorTmsTripListItem): number {
  const s = `${item.rawTripStatus ?? ""} ${item.displayStatus ?? ""}`.toUpperCase();
  if (/(COMPLETED|DELIVERED|CLOSED|POD)/.test(s)) return 4;
  if (/(IN_TRANSIT|TRANSIT|LOADED|EN_ROUTE)/.test(s)) return 3;
  if (/(DISPATCHED|IN_PROGRESS|PLACED|LOADING|AT_LOAD)/.test(s)) return 2;
  if (/(AWARDED|ALLOCATED|ASSIGNED|CONFIRMED|PENDING)/.test(s)) return 1;
  return item.tripId ? 2 : 1;
}

function tripTab(item: VendorTmsTripListItem): "IN_PROGRESS" | "COMPLETED" {
  const s = `${item.rawTripStatus ?? ""} ${item.displayStatus ?? ""}`.toUpperCase();
  if (/(COMPLETED|DELIVERED|CLOSED|CANCELLED)/.test(s)) return "COMPLETED";
  return "IN_PROGRESS";
}

function listStatusLabel(item: VendorTmsTripListItem) {
  const s = `${item.rawTripStatus ?? ""} ${item.displayStatus ?? ""}`.toUpperCase();
  if (tripTab(item) === "COMPLETED") {
    const raw = item.displayStatus ?? item.rawTripStatus ?? "Delivered";
    return raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  if (/DISPATCHED/.test(s)) return "Dispatched";
  if (/(IN_TRANSIT|TRANSIT|LOADED|EN_ROUTE)/.test(s)) return "In Transit";
  return "In Progress";
}

function listStatusTone(item: VendorTmsTripListItem): StatusTone {
  if (tripTab(item) === "COMPLETED") return "completed";
  const s = `${item.rawTripStatus ?? ""} ${item.displayStatus ?? ""}`.toUpperCase();
  if (/(DISPATCHED|IN_TRANSIT|TRANSIT|LOADED|EN_ROUTE)/.test(s)) return "dispatched";
  return "in_progress";
}

function tripRef(item: VendorTmsTripListItem) {
  return item.indentNumber ?? item.lrNumber ?? `IND-${item.indentId.slice(0, 8).toUpperCase()}`;
}

function cargoMetaLine(item: VendorTmsTripListItem) {
  const description = item.cargoDescription ?? item.clientName ?? "Assigned load";
  const weight = item.cargoWeightLabel;
  return { description, weight };
}

export function VendorAssignedTripsPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<VendorTmsTripListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TripTab>("ALL");
  const [sort, setSort] = useState<SortKey>("newest");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const result = await fetchVendorTmsTrips(companyId);
      setLoading(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setItems(result.data.items ?? []);
    })();
  }, [companyId]);

  const inProgressCount = items.filter((i) => tripTab(i) === "IN_PROGRESS").length;
  const completedCount = items.filter((i) => tripTab(i) === "COMPLETED").length;

  const visible = useMemo(() => {
    let list = items;
    if (tab === "IN_PROGRESS") list = list.filter((i) => tripTab(i) === "IN_PROGRESS");
    if (tab === "COMPLETED") list = list.filter((i) => tripTab(i) === "COMPLETED");
    if (sort === "route") {
      list = [...list].sort((a, b) =>
        (a.route ?? "").localeCompare(b.route ?? "", undefined, { sensitivity: "base" }),
      );
    }
    return list;
  }, [items, tab, sort]);

  return (
    <VendorPageShell
      showHero={false}
      eyebrow="Assigned Trips"
      title="Assigned Trips"
      contentClassName="space-y-5"
      ambientBackdrop={
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden select-none sm:h-64"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={clientAssets.assignedTripsHighway}
            alt=""
            className="h-full w-full object-cover object-[70%_55%] opacity-75 saturate-[1.04]"
          />
          <div
            className="absolute inset-0"
            style={{
              background: [
                "radial-gradient(ellipse 62% 88% at 18% 36%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.85) 38%, rgba(244,247,251,0.36) 70%, rgba(244,247,251,0) 100%)",
                "linear-gradient(96deg, #FFFFFF 0%, rgba(255,255,255,0.96) 22%, rgba(255,255,255,0.74) 44%, rgba(255,255,255,0.22) 68%, rgba(255,255,255,0.06) 100%)",
                HERO_BOTTOM_MIST_CANVAS,
              ].join(", "),
            }}
          />
        </div>
      }
      heroChildren={
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FEF9C3]/75 text-[#CA8A04] shadow-2xs">
            <CalendarCheck2 className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Assigned Trips
            </h1>
            <p className="truncate text-xs text-slate-500">
              Execution status from TMS for loads you&apos;ve won.
            </p>
          </div>
        </div>
      }
    >
      {error ? <AttentionAlert>{error}</AttentionAlert> : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["ALL", `All Trips (${items.length})`],
              ["IN_PROGRESS", `In Progress (${inProgressCount})`],
              ["COMPLETED", `Completed (${completedCount})`],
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
                  : "border border-slate-200/85 bg-white text-slate-700 shadow-2xs hover:bg-slate-50",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <select
            aria-label="Sort trips"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-10 appearance-none rounded-full border border-slate-200/90 bg-white py-0 pl-4 pr-9 text-xs font-semibold text-[#0F172A] shadow-2xs focus-visible:border-[#FACC15] focus-visible:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="route">Route A–Z</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
        </div>
      </div>

      <AsyncSection
        loading={loading}
        skeleton={
          <ul className="space-y-4">
            <TripCardSkeleton count={2} />
          </ul>
        }
      >
        <ul className="space-y-4">
          {visible.length === 0 ? (
            <li className="rounded-3xl border border-dashed border-slate-200 bg-white/90 py-14 text-center text-sm text-slate-500 shadow-2xs">
              No assigned trips in this view yet. Win a load on the board to see execution here.
            </li>
          ) : (
            visible.map((item) => {
              const linkId = item.tripId ?? item.indentId;
              const href = linkPath(
                `/vendor/trips/${encodeURIComponent(linkId)}?companyId=${encodeURIComponent(companyId)}`,
              );
              const route = item.route ? compactRouteFromSummary(item.route) : "—";
              const progress = tripProgressIndex(item);
              const tone = listStatusTone(item);
              const cargo = cargoMetaLine(item);

              return (
                <li key={`${item.indentId}-${item.tripId ?? "indent"}`}>
                  <article className="rounded-3xl border border-slate-200/75 bg-white/95 p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.22)] transition hover:border-[#FACC15]/45 hover:shadow-[0_18px_46px_-26px_rgba(15,23,42,0.28)] sm:px-6 sm:py-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                          <Package className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-400">Trip ID</p>
                          <p className="font-bold tracking-tight text-[#0F172A]">
                            {tripRef(item)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                            tone === "dispatched"
                              ? "border-sky-200/80 bg-sky-50 text-sky-700"
                              : "border-emerald-200/80 bg-emerald-50 text-emerald-700",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              tone === "dispatched" ? "bg-sky-500" : "bg-emerald-500",
                            )}
                          />
                          {listStatusLabel(item)}
                        </span>
                      </div>

                      <div className="ml-auto flex items-center gap-2.5">
                        {item.vendorRateInr != null ? (
                          <p className="text-lg font-bold tabular-nums text-[#0F172A]">
                            {formatInr(String(item.vendorRateInr))}
                          </p>
                        ) : null}
                        <Link
                          href={href}
                          className="grid size-8 place-items-center rounded-full border border-slate-200/90 bg-slate-50/70 text-slate-600 transition hover:border-[#FACC15] hover:bg-[#FEF9C3]/40 hover:text-[#0F172A]"
                          aria-label={`Open trip ${tripRef(item)}`}
                        >
                          <ChevronRight className="size-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                      <div className="min-w-0 lg:w-[36%] lg:shrink-0">
                        <p className="text-[15px] font-bold text-[#0F172A]">
                          <RouteSummaryInline summary={route} />
                        </p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                          <Package className="size-3.5 shrink-0 text-slate-400" aria-hidden />
                          <span>{cargo.description}</span>
                          {cargo.weight ? (
                            <>
                              <span className="text-slate-300" aria-hidden>
                                |
                              </span>
                              <span className="font-medium text-slate-600">{cargo.weight}</span>
                            </>
                          ) : null}
                          {!item.tripId ? (
                            <span className="text-xs text-amber-700">· Syncing from TMS</span>
                          ) : null}
                        </p>
                      </div>

                      <div className="min-w-0 flex-1">
                        <VendorTripProgressStepper
                          step={progress}
                          milestones={item.milestoneAt}
                        />
                      </div>
                    </div>
                  </article>
                </li>
              );
            })
          )}
        </ul>
      </AsyncSection>

      <p className="pt-1 text-center text-xs text-slate-500">
        Need loads to execute?{" "}
        <Link
          href={linkPath("/vendor/requirements")}
          className="font-semibold text-[#0F172A] hover:underline"
        >
          Open load board
        </Link>
      </p>
    </VendorPageShell>
  );
}