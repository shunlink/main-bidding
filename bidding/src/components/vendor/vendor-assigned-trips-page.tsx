"use client";

import { ChevronDown, ChevronRight, ClipboardList, Layers, Package } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { TripCardSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert, FocusSurface } from "@/components/motion/focus-attention";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VendorTripProgressStepper } from "@/components/vendor/vendor-trip-progress-stepper";
import { fetchVendorTmsTrips } from "@/features/vendor/tms-api";
import type { VendorTmsTripListItem } from "@/features/vendor/tms-types";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type TripTab = "ALL" | "IN_PROGRESS" | "COMPLETED";
type SortKey = "newest" | "route";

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
  if (tripTab(item) === "COMPLETED") {
    const raw = item.displayStatus ?? item.rawTripStatus ?? "Delivered";
    return raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return "In Progress";
}

function listStatusTone(item: VendorTmsTripListItem): "in_progress" | "done" {
  return tripTab(item) === "COMPLETED" ? "done" : "in_progress";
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
      eyebrow="Assigned trips"
      title="Execution status from TMS for loads you've won."
      contentClassName="space-y-5"
      titleIcon={<ShellTitleIcon icon={ClipboardList} />}
    >
      {error ? <AttentionAlert>{error}</AttentionAlert> : null}

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ALL", `All trips (${items.length})`],
                ["IN_PROGRESS", `In progress (${inProgressCount})`],
                ["COMPLETED", `Completed (${completedCount})`],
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
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Layers className="size-3.5 text-slate-400" />
            <div className="relative">
              <select
                aria-label="Sort trips"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-9 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3 pr-8 text-xs font-semibold text-[#0F172A]"
              >
                <option value="newest">Newest first</option>
                <option value="route">Route A–Z</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </header>

        <AsyncSection
          loading={loading}
          skeleton={<ul className="space-y-4 p-4 sm:p-5"><TripCardSkeleton count={2} /></ul>}
        >
          <ul className="divide-y divide-slate-100 p-4 sm:p-5">
            {visible.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-slate-200 py-14 text-center text-sm text-slate-500">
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
                      <FocusSurface active={tone === "in_progress"} className="relative rounded-2xl">
                        <article className="relative rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#FACC15]/35 hover:shadow-md sm:p-5">
                        <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-5 sm:top-5">
                          {item.vendorRateInr != null ? (
                            <p className="text-lg font-bold tabular-nums text-[#0F172A]">
                              {formatInr(String(item.vendorRateInr))}
                            </p>
                          ) : null}
                          <Link
                            href={href}
                            className="grid size-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-[#FACC15]/50 hover:text-[#0F172A]"
                            aria-label="Open trip"
                          >
                            <ChevronRight className="size-4" />
                          </Link>
                        </div>

                        <div className="flex flex-col gap-5 pr-24 lg:flex-row lg:items-stretch lg:gap-0 lg:pr-36">
                          <div className="min-w-0 flex-1 lg:pr-6">
                            <div className="flex gap-3">
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FFF7ED] text-[#EA580C]">
                                <Package className="size-5" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Trip ID</p>
                                <p className="font-bold text-[#0F172A]">{tripRef(item)}</p>
                                <span
                                  className={cn(
                                    "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                                    tone === "done"
                                      ? "bg-emerald-50 text-emerald-800"
                                      : "bg-emerald-50 text-emerald-800",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "size-1.5 rounded-full",
                                      tone === "done" ? "bg-emerald-500" : "bg-emerald-500",
                                    )}
                                  />
                                  {listStatusLabel(item)}
                                </span>
                              </div>
                            </div>

                            <p className="mt-4 text-base font-bold text-[#0F172A]">
                              <span className="line-clamp-2">{route}</span>
                            </p>
                            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                              <Package className="size-3.5 shrink-0 text-slate-400" aria-hidden />
                              <span>{cargo.description}</span>
                              {cargo.weight ? (
                                <>
                                  <span className="text-slate-300" aria-hidden>
                                    |
                                  </span>
                                  <span className="font-medium text-slate-700">{cargo.weight}</span>
                                </>
                              ) : null}
                              {!item.tripId ? (
                                <span className="text-xs text-amber-700">· Syncing from TMS</span>
                              ) : null}
                            </p>
                          </div>

                          <div
                            className="hidden w-px shrink-0 self-stretch bg-slate-200 lg:mx-5 lg:block"
                            aria-hidden
                          />

                          <div className="flex w-full min-w-0 items-center lg:max-w-[min(100%,28rem)] lg:flex-[1.15]">
                            <VendorTripProgressStepper
                              step={progress}
                              milestones={item.milestoneAt}
                              className="lg:pt-1"
                            />
                          </div>
                        </div>
                        </article>
                      </FocusSurface>
                    </li>
                  );
                })
            )}
          </ul>
        </AsyncSection>
      </section>

      <p className="text-center text-xs text-slate-500">
        Need loads to execute?{" "}
        <Link href={linkPath("/vendor/requirements")} className="font-semibold text-[#0F172A] hover:underline">
          Open load board
        </Link>
      </p>
    </VendorPageShell>
  );
}