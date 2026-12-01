"use client";

import {
  ArrowLeft,
  Ban,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gauge,
  Package,
  PencilLine,
  Plus,
  Rocket,
  Lock,
  Search,
  Trophy,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryParams } from "@/lib/use-query-params";
import { linkPath } from "@/lib/env";

import { AnimatedTabs } from "@/components/aceternity/animated-tabs";
import { GlowCard } from "@/components/aceternity/glow-card";
import { RouteSummaryInline, RouteVisual } from "@/components/bidding/route-visual";
import { BidLeaderboard, DealRoom, useClientBids } from "@/components/bids/client-requirement-bids";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { REQUIREMENT_STATUS_LABELS, VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { buildDashboardSummary } from "@/features/client-requirements/list-utils";
import type {
  ClientRequirementDetail,
  ClientRequirementListItem,
  DashboardSummary,
  RequirementFormValues,
  RequirementsListQuery,
  RequirementsListResult,
  RequirementStatus,
  VehicleType,
} from "@/features/client-requirements/types";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import { useRequirementsListState } from "@/features/client-requirements/use-requirements-list-state";
import { formatDate, formatDateTime, formatInr } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { ClientCuratedCarrierOffers } from "./client-curated-carrier-offers";
import { ClientDashboardSummary } from "./client-dashboard-summary";
import { RequirementForm, type RequirementFormSubmitPhase } from "./requirement-form";
import { RequirementStatusBadge } from "./requirement-status-badge";

export type ClientRequirementsViewMode = "split" | "list" | "detail";

export type ClientRequirementsWorkspaceProps = {
  companyId: string;
  items: ClientRequirementDetail[];
  /** `list` = requirements index; `detail` = single load page; `split` = legacy two-pane desk. */
  viewMode?: ClientRequirementsViewMode;
  /** When `detail`, the requirement id shown (from route). */
  fixedRequirementId?: string | null;
  loading?: boolean;
  showFormPanel?: boolean;
  /** Shown instead of the first-load CTA when onboarding is incomplete. */
  loadCreationBlocked?: ReactNode;
  serverList?: {
    query: RequirementsListQuery;
    result: RequirementsListResult;
    onQueryChange: (patch: Partial<RequirementsListQuery>) => void;
    summary: DashboardSummary | null;
    listError?: string | null;
  };
  mutations?: {
    submitPhase: RequirementFormSubmitPhase;
    serverError: string | null;
    lifecycleBusy: boolean;
    /** Resolves to the new requirement id on success. */
    onCreateSubmit: (values: RequirementFormValues) => Promise<string | void>;
    onEditSubmit: (
      requirementId: string,
      expectedVersion: number,
      values: RequirementFormValues,
    ) => Promise<void>;
    onPublish: (detail: ClientRequirementDetail) => Promise<void>;
    onCancel: (detail: ClientRequirementDetail) => Promise<void>;
    onMutationReset: () => void;
  };
  onRequirementSelect?: (id: string) => Promise<void>;
};

const STATUS_TABS: { value: RequirementStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PUBLISHED", label: "Live" },
  { value: "CURATED", label: "Rates ready" },
  { value: "DRAFT", label: "Drafts" },
  { value: "AWARDED", label: "Awarded" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

type RequirementDetailTab = "overview" | "rates";

export function ClientRequirementsWorkspace({
  companyId,
  items,
  viewMode = "split",
  fixedRequirementId = null,
  loading = false,
  showFormPanel = true,
  loadCreationBlocked,
  serverList,
  mutations,
  onRequirementSelect,
}: ClientRequirementsWorkspaceProps) {
  const { searchParams, setQueryParams } = useQueryParams();
  const requirementIdFromUrl = searchParams.get("requirementId");

  const listItems = useMemo<ClientRequirementListItem[]>(
    () =>
      items.map(({ id, status, title, routeSummary, vehicleType, quantity, quantityUnit, pickupAt, updatedAt }) => ({
        id,
        status,
        title,
        routeSummary,
        vehicleType,
        quantity,
        quantityUnit,
        pickupAt,
        updatedAt,
      })),
    [items],
  );

  const clientList = useRequirementsListState(listItems);
  const query = serverList?.query ?? clientList.query;
  const patchQuery = serverList?.onQueryChange ?? clientList.patchQuery;
  const result = serverList?.result ?? clientList.result;
  const summary = useMemo(
    () => serverList?.summary ?? buildDashboardSummary(listItems),
    [listItems, serverList?.summary],
  );

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (viewMode === "detail" && fixedRequirementId) return fixedRequirementId;
    if (viewMode === "list") return null;
    return requirementIdFromUrl;
  });
  const [mobileDetail, setMobileDetail] = useState(false);
  const [sheet, setSheet] = useState<null | "create" | "edit">(null);
  const [createFormKey, setCreateFormKey] = useState(0);
  const [search, setSearch] = useState(query.search);
  const requestedDetails = useRef(new Set<string>());
  const restoredRequirementFromUrl = useRef(false);

  useEffect(() => {
    if (requirementIdFromUrl && requirementIdFromUrl !== selectedId) {
      setSelectedId(requirementIdFromUrl);
      restoredRequirementFromUrl.current = false;
    }
  }, [requirementIdFromUrl, selectedId]);

  useEffect(() => {
    if (viewMode === "detail" && fixedRequirementId) {
      setSelectedId(fixedRequirementId);
      if (onRequirementSelect) {
        void onRequirementSelect(fixedRequirementId);
      }
      return;
    }
    if (viewMode === "list") return;
    if (restoredRequirementFromUrl.current) return;
    if (requirementIdFromUrl) {
      setSelectedId(requirementIdFromUrl);
      if (onRequirementSelect) {
        void onRequirementSelect(requirementIdFromUrl);
      }
      restoredRequirementFromUrl.current = true;
      return;
    }
    if (!selectedId && items.length > 0) {
      const id = items[0].id;
      setSelectedId(id);
      setQueryParams({ requirementId: id });
    }
  }, [
    viewMode,
    fixedRequirementId,
    requirementIdFromUrl,
    items,
    onRequirementSelect,
    selectedId,
    setQueryParams,
  ]);

  useEffect(() => {
    if (!selectedId) return;
    if (items.some((item) => item.id === selectedId)) return;
    if (requirementIdFromUrl === selectedId) return;
    if (items.length > 0 && !requirementIdFromUrl) {
      setSelectedId(items[0].id);
      setQueryParams({ requirementId: items[0].id });
    }
  }, [items, selectedId, requirementIdFromUrl, setQueryParams]);

  // Debounce search so typing doesn't refetch on every keystroke.
  useEffect(() => {
    if (search === query.search) return;
    const id = window.setTimeout(() => patchQuery({ search, page: 1 }), 300);
    return () => window.clearTimeout(id);
  }, [search, query.search, patchQuery]);

  const selected = items.find((item) => item.id === selectedId && item.pickup) ?? null;

  // List rows don't carry route/timing details; fetch them once per selection.
  useEffect(() => {
    if (!selectedId || selected || !onRequirementSelect) return;
    if (requestedDetails.current.has(selectedId)) return;
    requestedDetails.current.add(selectedId);
    void onRequirementSelect(selectedId);
  }, [selectedId, selected, onRequirementSelect]);

  useEffect(() => {
    if (mutations?.submitPhase === "success" && sheet) {
      setSheet(null);
      mutations.onMutationReset();
    }
  }, [mutations, sheet]);

  const connected = Boolean(mutations);

  const openCreate = () => {
    mutations?.onMutationReset();
    setCreateFormKey((key) => key + 1);
    setSheet("create");
  };

  const selectRow = (id: string) => {
    setSelectedId(id);
    setMobileDetail(true);
    mutations?.onMutationReset();
    setQueryParams({ requirementId: id, bidId: null });
    if (onRequirementSelect) {
      void onRequirementSelect(id);
    }
  };

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const noLoadsAtAll = !loading && summary.total === 0 && query.status === "ALL" && !query.search;

  const listBackHref = linkPath(`/client/requirements?companyId=${encodeURIComponent(companyId)}`);
  const showSummaryStrip = viewMode === "split";

  if (viewMode === "detail") {
    const detailItem =
      items.find((item) => item.id === (fixedRequirementId ?? selectedId)) ?? null;
    return (
      <div className="mx-auto max-w-4xl">
        {detailItem ? (
          <RequirementDealDesk
            key={detailItem.id}
            companyId={companyId}
            requirement={detailItem}
            connected={connected}
            showFormPanel={showFormPanel}
            lifecycleBusy={mutations?.lifecycleBusy ?? false}
            serverError={sheet ? null : (mutations?.serverError ?? null)}
            backHref={listBackHref}
            onBack={() => {}}
            onEdit={() => {
              mutations?.onMutationReset();
              setSheet("edit");
            }}
            onPublish={() => void mutations?.onPublish(detailItem)}
            onCancel={() => void mutations?.onCancel(detailItem)}
            onRequirementSelect={onRequirementSelect}
          />
        ) : (
          <div className="space-y-4 py-8">
            <Link href={listBackHref} className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <ArrowLeft className="size-3.5" /> All requirements
            </Link>
            <div className="h-40 animate-pulse rounded-2xl bg-muted" />
          </div>
        )}
        {renderSheet()}
      </div>
    );
  }

  if (noLoadsAtAll) {
    return (
      <div className={cn(viewMode === "split" ? "flex h-full flex-col" : "space-y-6")}>
        {showSummaryStrip ? <ClientDashboardSummary summary={summary} /> : null}
        {loadCreationBlocked ? (
          loadCreationBlocked
        ) : (
          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-6">
            <div aria-hidden className="bg-grid mask-radial absolute inset-0 opacity-60" />
            <GlowCard className="relative max-w-lg p-10 text-center shadow-xl">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--brand),var(--brand-2))] text-white shadow-lg">
                <Package className="size-6" />
              </span>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight">Publish your first load</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Describe the lane once. Verified carriers will start sending offers you can compare, counter and award — all from this desk.
              </p>
              {showFormPanel ? (
                <Button variant="brand" size="lg" className="mt-8" onClick={openCreate}>
                  <Plus /> Create a load
                </Button>
              ) : null}
            </GlowCard>
          </div>
        )}
        {renderSheet()}
      </div>
    );
  }

  function renderSheet() {
    if (!showFormPanel) return null;
    return (
      <Sheet
        open={sheet !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSheet(null);
            mutations?.onMutationReset();
          }
        }}
        personaClass="persona-client"
        title={sheet === "edit" ? "Edit draft load" : "New load"}
        description={
          sheet === "edit"
            ? "Changes are saved to the draft. Publish when you're ready."
            : "Saved as a draft first — you can review before going live."
        }
      >
        {sheet === "create" ? (
          <RequirementForm
            key={`create-${createFormKey}`}
            mode="create"
            onSubmit={
              mutations
                ? async (values) => {
                    const id = await mutations.onCreateSubmit(values);
                    if (typeof id === "string") {
                      setSelectedId(id);
                      setMobileDetail(true);
                      setQueryParams({ requirementId: id, bidId: null });
                    }
                  }
                : undefined
            }
            submitPhase={mutations?.submitPhase}
            serverError={mutations?.serverError}
            disabled={!connected}
          />
        ) : null}
        {sheet === "edit" && selected ? (
          <RequirementForm
            mode="edit"
            initialValues={{
              title: selected.title,
              pickup: selected.pickup,
              destination: selected.destination,
              timing: {
                ...selected.timing,
                bidDurationHours:
                  selected.timing.bidDurationHours >= 2
                    ? selected.timing.bidDurationHours
                    : 6,
              },
              materialDescription: selected.materialDescription,
              quantity: selected.quantity,
              quantityUnit: selected.quantityUnit,
              vehicleType: selected.vehicleType,
              vehicleRequirements: selected.vehicleRequirements,
              clientBudgetInr: selected.clientBudgetInr ?? "",
              additionalInstructions: selected.additionalInstructions,
            }}
            onSubmit={(values) => mutations!.onEditSubmit(selected.id, selected.version, values)}
            submitPhase={mutations?.submitPhase}
            serverError={mutations?.serverError}
          />
        ) : null}
      </Sheet>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Your requirements</h2>
            <p className="text-sm text-muted-foreground">
              Open a load to publish, track auction status, or award a carrier.
            </p>
          </div>
          {showFormPanel ? (
            <Button variant="brand" onClick={openCreate}>
              <Plus /> New requirement
            </Button>
          ) : null}
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search loads, lanes, IDs"
              aria-label="Search loads"
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm"
            />
          </div>
          <AnimatedTabs
            size="sm"
            value={query.status}
            onChange={(status) => patchQuery({ status, page: 1 })}
            tabs={STATUS_TABS.map((tab) => ({
              ...tab,
              count: tab.value === "ALL" ? summary.total : summary.byStatus[tab.value],
            }))}
          />
        </div>

        {serverList?.listError ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverList.listError}
          </p>
        ) : null}

        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card" aria-busy={loading}>
          {loading && result.items.length === 0
            ? Array.from({ length: 5 }, (_, idx) => (
                <li key={idx} className="h-16 animate-pulse bg-muted/40" />
              ))
            : result.items.map((item) => (
                <li key={item.id}>
                  <RequirementRow
                    item={item}
                    selected={false}
                    companyId={companyId}
                    linkMode
                    onSelect={() => {}}
                  />
                </li>
              ))}
          {!loading && result.items.length === 0 ? (
            <li className="px-4 py-12 text-center text-sm text-muted-foreground">No loads match these filters.</li>
          ) : null}
        </ul>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {result.total} load{result.total === 1 ? "" : "s"} · page {result.page}/{totalPages}
          </span>
          <span className="flex gap-1">
            <Button size="icon" variant="ghost" className="size-7" disabled={result.page <= 1} onClick={() => patchQuery({ page: result.page - 1 })}>
              <ChevronLeft />
            </Button>
            <Button size="icon" variant="ghost" className="size-7" disabled={result.page >= totalPages} onClick={() => patchQuery({ page: result.page + 1 })}>
              <ChevronRight />
            </Button>
          </span>
        </div>
        {renderSheet()}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {showSummaryStrip ? (
        <ClientDashboardSummary summary={summary} loading={loading && !serverList?.summary} />
      ) : null}

      <div
        className="hidden border-b border-border bg-card/50 px-4 py-2 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[380px_minmax(0,1fr)]"
        aria-hidden
      >
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          1 · Your loads
        </p>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          2 · Details &amp; offers
        </p>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Load list */}
        <aside
          className={cn(
            "w-full shrink-0 flex-col border-r border-border bg-surface lg:flex lg:w-[340px] 2xl:w-[380px]",
            mobileDetail ? "hidden" : "flex",
          )}
        >
          <div className="border-b border-border bg-muted/15 px-4 py-2.5">
            <p className="text-xs font-semibold text-foreground">Your loads</p>
            <p className="text-[11px] text-muted-foreground">Select one to open the deal desk.</p>
          </div>
          <div className="space-y-3 border-b border-border p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search loads, lanes, IDs"
                  aria-label="Search loads"
                  className="h-9 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
                />
              </div>
              {showFormPanel ? (
                <Button size="icon" variant="brand" onClick={openCreate} aria-label="New load" title="New load">
                  <Plus />
                </Button>
              ) : null}
            </div>
            <div className="-mx-1 overflow-x-auto px-1 pb-0.5">
              <AnimatedTabs
                size="sm"
                value={query.status}
                onChange={(status) => patchQuery({ status, page: 1 })}
                tabs={STATUS_TABS.map((tab) => ({
                  ...tab,
                  count: tab.value === "ALL" ? summary.total : summary.byStatus[tab.value],
                }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <CompactSelect
                label="Vehicle"
                value={query.vehicleType}
                onChange={(value) => patchQuery({ vehicleType: value as VehicleType | "ALL", page: 1 })}
                options={[{ value: "ALL", label: "All vehicles" }, ...VEHICLE_TYPES.map((type) => ({ value: type, label: VEHICLE_TYPE_LABELS[type] }))]}
              />
              <CompactSelect
                label="Sort"
                value={`${query.sortBy}:${query.sortDir}`}
                onChange={(value) => {
                  const [sortBy, sortDir] = value.split(":") as [RequirementsListQuery["sortBy"], RequirementsListQuery["sortDir"]];
                  patchQuery({ sortBy, sortDir });
                }}
                options={[
                  { value: "pickupAt:desc", label: "Pickup · latest" },
                  { value: "pickupAt:asc", label: "Pickup · soonest" },
                  { value: "updatedAt:desc", label: "Recently updated" },
                  { value: "status:asc", label: "Status" },
                ]}
              />
            </div>
          </div>

          {serverList?.listError ? (
            <p className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {serverList.listError}
            </p>
          ) : null}

          <ul className="scroll-pane min-h-0 flex-1 divide-y divide-border p-0" aria-busy={loading}>
            {loading && result.items.length === 0
              ? Array.from({ length: 6 }, (_, idx) => (
                  <li key={idx} className="h-16 animate-pulse bg-muted/40 px-4" />
                ))
              : result.items.map((item) => (
                  <li key={item.id}>
                    <RequirementRow item={item} selected={item.id === selectedId} onSelect={() => selectRow(item.id)} />
                  </li>
                ))}
            {!loading && result.items.length === 0 ? (
              <li className="px-4 py-10 text-center text-sm text-muted-foreground">No loads match these filters.</li>
            ) : null}
          </ul>

          <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
            <span>
              {result.total} load{result.total === 1 ? "" : "s"} · page {result.page}/{totalPages}
            </span>
            <span className="flex gap-1">
              <Button size="icon" variant="ghost" className="size-7" disabled={result.page <= 1} onClick={() => patchQuery({ page: result.page - 1 })} aria-label="Previous page">
                <ChevronLeft />
              </Button>
              <Button size="icon" variant="ghost" className="size-7" disabled={result.page >= totalPages} onClick={() => patchQuery({ page: result.page + 1 })} aria-label="Next page">
                <ChevronRight />
              </Button>
            </span>
          </div>
        </aside>

        {/* Selected load */}
        <section className={cn("min-w-0 flex-1 lg:flex", mobileDetail ? "flex" : "hidden")}>
          {selected ? (
            <RequirementDealDesk
              key={selected.id}
              companyId={companyId}
              requirement={selected}
              connected={connected}
              showFormPanel={showFormPanel}
              lifecycleBusy={mutations?.lifecycleBusy ?? false}
              serverError={sheet ? null : (mutations?.serverError ?? null)}
              onBack={() => setMobileDetail(false)}
              onEdit={() => {
                mutations?.onMutationReset();
                setSheet("edit");
              }}
              onPublish={() => void mutations?.onPublish(selected)}
              onCancel={() => void mutations?.onCancel(selected)}
              onRequirementSelect={onRequirementSelect}
            />
          ) : selectedId ? (
            <div className="flex-1 space-y-4 p-6">
              <div className="h-8 w-1/2 animate-pulse rounded-lg bg-muted" />
              <div className="h-40 animate-pulse rounded-2xl bg-muted" />
              <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-sm font-medium text-foreground">No load selected</p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Choose a load from the list on the left, or create a new one with the + button.
              </p>
            </div>
          )}
        </section>
      </div>

      {renderSheet()}
    </div>
  );
}

function CompactSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-8 w-full rounded-lg border border-input bg-card px-2 text-xs font-medium text-foreground focus-visible:border-brand focus-visible:outline-none"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function RequirementRow({
  item,
  selected,
  onSelect,
  companyId,
  linkMode = false,
}: {
  item: ClientRequirementListItem;
  selected: boolean;
  onSelect: () => void;
  companyId?: string;
  linkMode?: boolean;
}) {
  const className = cn(
    "group relative block w-full px-4 py-3 text-left transition-all duration-200",
    selected
      ? "bg-brand/8 shadow-[inset_3px_0_0_0_var(--brand)] before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-brand"
      : "hover:-translate-y-px hover:bg-muted/50 hover:shadow-[inset_3px_0_0_0_color-mix(in_oklab,var(--brand)_55%,transparent)]",
  );
  const inner = (
      <span className="relative block space-y-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{item.title}</span>
          <RequirementStatusBadge status={item.status} />
        </span>
        <RouteSummaryInline summary={item.routeSummary} className="block truncate text-xs text-muted-foreground" />
        <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarClock className="size-3 shrink-0" /> {formatDate(item.pickupAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Truck className="size-3 shrink-0" /> {VEHICLE_TYPE_LABELS[item.vehicleType]}
          </span>
          <span>
            {item.quantity} {item.quantityUnit}
          </span>
        </span>
      </span>
  );

  if (linkMode && companyId) {
    const tabQuery =
      item.status === "CURATED" ? "&tab=rates" : "";
    return (
      <Link
        href={linkPath(
          `/client/requirements/${encodeURIComponent(item.id)}?companyId=${encodeURIComponent(companyId)}${tabQuery}`,
        )}
        className={className}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onSelect} aria-current={selected ? "true" : undefined} className={className}>
      {inner}
    </button>
  );
}

function RequirementDealDesk({
  companyId,
  requirement,
  connected,
  showFormPanel,
  lifecycleBusy,
  serverError,
  onBack,
  backHref,
  onEdit,
  onPublish,
  onCancel,
  onRequirementSelect,
}: {
  companyId: string;
  requirement: ClientRequirementDetail;
  connected: boolean;
  showFormPanel: boolean;
  lifecycleBusy: boolean;
  serverError: string | null;
  onBack: () => void;
  backHref?: string;
  onEdit: () => void;
  onPublish: () => void;
  onCancel: () => void;
  onRequirementSelect?: (id: string) => Promise<void>;
}) {
  const { searchParams, setQueryParams } = useQueryParams();
  const urlBidId = searchParams.get("bidId");

  const bids = useClientBids({
    companyId,
    requirementId: requirement.id,
    requirementStatus: requirement.status,
    urlBidId,
    onBidIdChange: (bidId) => setQueryParams({ bidId }),
  });
  const isWide = useMediaQuery("(min-width: 1280px)");
  const [copied, setCopied] = useState(false);

  const isDraft = requirement.status === "DRAFT";
  const isCurated = requirement.status === "CURATED";
  const canCancel = connected && (isDraft || requirement.status === "PUBLISHED");

  const tabParam = searchParams.get("tab");
  const detailTab: RequirementDetailTab =
    tabParam === "rates" || tabParam === "overview"
      ? tabParam
      : isCurated
        ? "rates"
        : "overview";

  const setDetailTab = (tab: RequirementDetailTab) => {
    setQueryParams({ tab });
  };

  const showOverviewBody = !isCurated || detailTab === "overview";

  return (
    <div className="flex min-w-0 flex-1">
      <div className="min-w-0 flex-1 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-3xl px-5 py-5 lg:px-7"
        >
          {backHref ? (
            <Link href={backHref} className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" /> All requirements
            </Link>
          ) : (
            <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-xs font-medium text-muted-foreground lg:hidden">
              <ArrowLeft className="size-3.5" /> Back to load list
            </button>
          )}

          {serverError ? (
            <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {serverError}
            </p>
          ) : null}

          {isDraft ? (
            <div className="mb-6 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-semibold text-foreground">Next step: publish this load</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Review the lane and cargo below, then publish so carriers can send offers.
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
                {connected && showFormPanel ? (
                  <Button variant="outline" size="sm" onClick={onEdit}>
                    <PencilLine /> Edit draft
                  </Button>
                ) : null}
                {canCancel ? (
                  <Button variant="ghost" size="sm" disabled={lifecycleBusy} onClick={onCancel} className="hover:text-destructive">
                    <Ban /> Discard
                  </Button>
                ) : null}
                {connected ? (
                  <Button variant="brand" size="sm" disabled={lifecycleBusy} onClick={onPublish}>
                    <Rocket /> Publish load
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          {requirement.status === "AWARDED" ? (
            <div className="mb-6 flex flex-col gap-1 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success sm:flex-row sm:items-center sm:gap-3">
              <Trophy className="size-5 shrink-0" />
              <div>
                {requirement.tmsHandoff?.status === "SUCCEEDED" ? (
                  <p>
                    Handed off to operations
                    {requirement.tmsHandoff.indentNumber || requirement.tmsHandoff.indentRef
                      ? ` · TMS indent ${requirement.tmsHandoff.indentNumber ?? requirement.tmsHandoff.indentRef}`
                      : ""}
                    .
                  </p>
                ) : requirement.tmsHandoff?.status === "FAILED" ? (
                  <p>Award recorded; TMS handoff failed. Operations will retry sync.</p>
                ) : (
                  <p>Awarded — syncing indent to operations…</p>
                )}
              </div>
            </div>
          ) : null}
          {requirement.status === "CANCELLED" || requirement.status === "CLOSED" ? (
            <div className="mb-6 rounded-xl border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
              This load is {REQUIREMENT_STATUS_LABELS[requirement.status].toLowerCase()}. No further bidding is possible.
            </div>
          ) : null}

          <article className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <header className="border-b border-border px-5 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <RequirementStatusBadge status={requirement.status} />
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(requirement.id);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1500);
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition hover:bg-muted"
                      title="Copy load ID"
                    >
                      <Copy className="size-3" /> {copied ? "Copied" : `#${requirement.id.slice(-8)}`}
                    </button>
                  </div>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{requirement.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Updated {formatDateTime(requirement.updatedAt)}
                    {requirement.publishedAt ? ` · Live since ${formatDateTime(requirement.publishedAt)}` : ""}
                  </p>
                </div>
                {!isDraft && (
                  <div className="flex flex-wrap gap-2">
                    {canCancel ? (
                      <Button variant="ghost" size="sm" disabled={lifecycleBusy} onClick={onCancel} className="hover:text-destructive">
                        <Ban /> Cancel load
                      </Button>
                    ) : null}
                  </div>
                )}
              </div>
            </header>

            {isCurated ? (
              <div className="border-b border-border px-5 py-3">
                <AnimatedTabs<RequirementDetailTab>
                  size="sm"
                  value={detailTab}
                  onChange={setDetailTab}
                  tabs={[
                    { value: "overview", label: "Load details" },
                    { value: "rates", label: "Carrier rates" },
                  ]}
                />
              </div>
            ) : null}

            {showOverviewBody ? (
              <>
                <div className="border-b border-border px-5 py-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Lane</p>
                  <RouteVisual pickup={requirement.pickup} destination={requirement.destination} />
                </div>

                <dl className="grid grid-cols-2 gap-4 border-b border-border px-5 py-4 text-sm sm:grid-cols-4">
                  <Fact label="Pickup" value={formatDateTime(requirement.timing.pickupAt)} />
                  <Fact label="Deliver by" value={formatDateTime(requirement.timing.deliveryBy)} />
                  <Fact label="Load" value={`${requirement.quantity} ${requirement.quantityUnit}`} />
                  <Fact label="Vehicle" value={VEHICLE_TYPE_LABELS[requirement.vehicleType]} />
                </dl>

                <div className="space-y-3 px-5 py-4 text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Cargo &amp; notes</p>
                  <p className="leading-relaxed">{requirement.materialDescription}</p>
                  {requirement.vehicleRequirements ? (
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Vehicle needs:</span> {requirement.vehicleRequirements}
                    </p>
                  ) : null}
                  {requirement.additionalInstructions ? (
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">Instructions:</span> {requirement.additionalInstructions}
                    </p>
                  ) : null}
                  {requirement.clientBudgetInr ? (
                    <p className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-brand/25 bg-brand/5 px-3 py-2 text-sm">
                      <Lock className="size-3.5 shrink-0 text-brand" />
                      <span>
                        <span className="font-medium text-foreground">Your budget (private):</span>{" "}
                        <span className="font-mono font-semibold">{formatInr(requirement.clientBudgetInr)}</span>
                      </span>
                    </p>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="px-5 py-4 text-xs text-muted-foreground">
                Select a carrier rate to award this load and start indent creation.
              </p>
            )}
          </article>

          {isCurated && detailTab === "rates" ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card px-5 py-5 shadow-sm">
              <ClientCuratedCarrierOffers
                layout="desk"
                requirementId={requirement.id}
                onAwarded={() => {
                  void onRequirementSelect?.(requirement.id);
                }}
              />
            </div>
          ) : null}

          {isDraft ? (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Carrier offers appear here after you publish this load.
            </p>
          ) : null}

          {showOverviewBody &&
          (requirement.status === "PUBLISHED" ||
            requirement.status === "AUCTION_LIVE" ||
            requirement.status === "AUCTION_CLOSED") ? (
            <div className="mt-8 rounded-xl border border-border bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
              Our operations team is running a carrier auction for this load. You will see
              broker-quoted carrier rates here when curation is complete — open the{" "}
              <strong className="font-medium text-foreground">Carrier rates</strong> tab when ready.
            </div>
          ) : null}

          {bids.showBids ? (
            <section className="mt-8 border-t border-border pt-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <Gauge className="size-4 text-brand" /> Carrier offers
                    <span className="rounded-md bg-muted px-1.5 text-xs font-semibold tabular-nums text-muted-foreground">
                      {bids.items.length}
                    </span>
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Compare landed prices. Select a row to open the deal room on the right.
                  </p>
                </div>
                {requirement.status === "PUBLISHED" ? (
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                      <span className="relative inline-flex size-2 rounded-full bg-success" />
                    </span>
                    Live · refreshes automatically
                  </span>
                ) : null}
              </div>
              <BidLeaderboard state={bids} budgetInr={requirement.clientBudgetInr} />
            </section>
          ) : null}

          <div className="h-6" />
        </motion.div>
      </div>

      {bids.showBids && isWide ? (
        <aside className="flex w-[380px] shrink-0 flex-col border-l border-border bg-card 2xl:w-[420px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={bids.selectedBidId ?? "empty"}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <DealRoom state={bids} requirementStatus={requirement.status} />
            </motion.div>
          </AnimatePresence>
        </aside>
      ) : null}

      {bids.showBids && !isWide ? (
        <Sheet
          open={Boolean(bids.selectedBidId)}
          onOpenChange={(open) => (!open ? bids.clearSelection() : undefined)}
          personaClass="persona-client"
          title="Deal room"
          className="max-w-md [&>div.scroll-pane]:p-0"
        >
          <div className="h-full">
            <DealRoom state={bids} requirementStatus={requirement.status} />
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold">{value}</dd>
    </div>
  );
}
