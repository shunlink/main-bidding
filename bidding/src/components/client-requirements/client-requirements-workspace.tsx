"use client";

import {
  ArrowLeft,
  Ban,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Gauge,
  Package,
  PencilLine,
  Plus,
  Rocket,
  Lock,
  Search,
  Sparkles,
  Trophy,
  Truck,
} from "lucide-react";
import { RequirementListPaneSkeleton } from "@/components/loading/workspace-skeletons";
import { AttentionAlert, FocusCta } from "@/components/motion/focus-attention";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryParams } from "@/lib/use-query-params";
import { linkPath } from "@/lib/env";

import { ClientRequirementsListView } from "@/components/client-requirements/client-requirements-list-view";
import { ClientDashboardKpiGrid } from "@/components/client-requirements/client-dashboard-kpi-grid";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { ShipperHero } from "@/components/layout/shipper-top-bar";
import { formatRequirementRef } from "@/features/client-requirements/requirement-row-presenter";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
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
import { clientAssets } from "@/lib/client-assets";
import { formatDate, formatDateTime, formatInr } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { ClientCuratedCarrierOffers } from "./client-curated-carrier-offers";
import { ClientDashboardSummary } from "./client-dashboard-summary";
import { RequirementForm, type RequirementFormSubmitPhase } from "./requirement-form";
import {
  RequirementHighlightCard,
  RequirementLaneBanner,
  RequirementLifecycleStepper,
} from "./requirement-showcase";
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
  const openCreateFromUrl = searchParams.get("new") === "1";

  const listItems = useMemo<ClientRequirementListItem[]>(() => [...items], [items]);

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
    if (openCreateFromUrl && showFormPanel && viewMode !== "detail") {
      setCreateFormKey((key) => key + 1);
      setSheet("create");
      setQueryParams({ new: null });
    }
  }, [openCreateFromUrl, showFormPanel, viewMode, setQueryParams]);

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

  useEffect(() => {
    setSearch(query.search);
  }, [query.search]);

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
    const hasFullDetail = Boolean(
      detailItem && detailItem.pickup && detailItem.destination && detailItem.timing,
    );
    return (
      <ClientPageShell
        showHero={false}
        eyebrow={CLIENT_HERO_EYEBROW.operations}
        title={detailItem?.title ?? "Requirement"}
        heroChildren={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={listBackHref}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm transition hover:border-[#FACC15]/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
            >
              <ArrowLeft className="size-3.5" />
              All requirements
            </Link>
            {detailItem ? (
              <span className="inline-flex h-9 items-center rounded-full border border-[#FACC15]/25 bg-[#FACC15]/10 px-3 font-mono text-[11px] font-semibold tabular-nums text-[#FACC15] backdrop-blur-sm">
                {formatRequirementRef(detailItem.id)}
              </span>
            ) : null}
          </div>
        }
        contentClassName="max-w-6xl space-y-5"
      >
        {detailItem && hasFullDetail ? (
          <RequirementDealDesk
            key={detailItem.id}
            layout="page"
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
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-3xl border border-white bg-white/90 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]"
                />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]" />
            <div className="grid gap-5 md:grid-cols-2">
              <div className="h-40 animate-pulse rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]" />
              <div className="h-40 animate-pulse rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]" />
            </div>
          </div>
        )}
        {renderSheet()}
      </ClientPageShell>
    );
  }

  if (noLoadsAtAll) {
    if (viewMode === "split") {
      return (
        <div className="flex h-full flex-col bg-[#F4F7FB]">
          <ShipperHero
            compact
            variant="shell"
            eyebrow={CLIENT_HERO_EYEBROW.operations}
            title="Requirements"
            description="Create, manage, and track your freight requirements from publish to award."
            titleIcon={<ShellTitleIcon icon={Package} />}
          />
          {showSummaryStrip ? <ClientDashboardSummary summary={summary} /> : null}
          {loadCreationBlocked ? loadCreationBlocked : null}
          {renderSheet()}
        </div>
      );
    }

    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.operations}
        title="Requirements"
        description="Create, manage, and track your freight requirements from publish to award."
        heroChildren={
          showFormPanel ? (
            <FocusCta>
              <Button
                variant="brand"
                size="lg"
                className="rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
                onClick={openCreate}
              >
                <Plus className="size-4" />
                Create a load
              </Button>
            </FocusCta>
          ) : undefined
        }
      >
        {loadCreationBlocked ? (
          loadCreationBlocked
        ) : (
          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
            <div aria-hidden className="bg-grid mask-radial absolute inset-0 opacity-40" />
            <GlowCard className="relative max-w-lg border-0 bg-transparent p-6 text-center shadow-none">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--brand),var(--brand-2))] text-white shadow-lg">
                <Package className="size-6" />
              </span>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight text-[#0F172A]">
                Publish your first load
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Describe the lane once. Verified carriers will start sending offers you can compare,
                counter and award — all from this desk.
              </p>
              {showFormPanel ? (
                <FocusCta className="mt-8">
                  <Button variant="brand" size="lg" className="rounded-full" onClick={openCreate}>
                    <Plus /> Create a load
                  </Button>
                </FocusCta>
              ) : null}
            </GlowCard>
          </div>
        )}
        {renderSheet()}
      </ClientPageShell>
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
      <ClientRequirementsListView
        companyId={companyId}
        summary={summary}
        loading={loading}
        listError={serverList?.listError}
        search={search}
        onSearchChange={setSearch}
        query={query}
        onQueryChange={patchQuery}
        result={result}
        totalPages={totalPages}
        onOpenCreate={openCreate}
        showFormPanel={showFormPanel}
        sheet={renderSheet()}
      />
    );
  }

  return (
    <div className="flex h-full flex-col gap-4 bg-[#F4F7FB]">
      <ShipperHero
        compact
        variant="shell"
        eyebrow={CLIENT_HERO_EYEBROW.operations}
        title="Requirements"
        description="Create, manage, and track your freight requirements from publish to award."
        titleIcon={<ShellTitleIcon icon={Package} />}
      />
      <ClientDashboardKpiGrid summary={summary} loading={loading} />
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
                  className="h-9 w-full rounded-lg border border-input/70 bg-white/30 pl-9 pr-3 text-sm backdrop-blur-md placeholder:text-muted-foreground/80 focus-visible:border-brand focus-visible:bg-white/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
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
            {loading && result.items.length === 0 ? (
              <RequirementListPaneSkeleton count={6} />
            ) : (
              result.items.map((item) => (
                  <li key={item.id}>
                    <RequirementRow item={item} selected={item.id === selectedId} onSelect={() => selectRow(item.id)} />
                  </li>
                ))
            )}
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
      ? "bg-amber-50 shadow-[inset_3px_0_0_0_#f5c518]"
      : "hover:-translate-y-0.5 hover:bg-white hover:shadow-md motion-reduce:transform-none",
  );
  const inner = (
      <span className="relative block space-y-1">
        <span className="flex items-center justify-between gap-2">
          <RouteSummaryInline
            summary={item.title}
            className="min-w-0 flex-1 text-sm font-semibold text-foreground"
          />
          <RequirementStatusBadge status={item.status} />
        </span>
        <RouteSummaryInline summary={item.routeSummary} className="text-xs text-muted-foreground" />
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
  layout = "embedded",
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
  layout?: "embedded" | "page";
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
  const isPage = layout === "page";
  const cardSurface = isPage
    ? "overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]"
    : "overflow-hidden rounded-xl border border-border bg-card shadow-sm";
  const { searchParams, setQueryParams } = useQueryParams();
  const urlBidId = searchParams.get("bidId");

  const bids = useClientBids({
    companyId,
    requirementId: requirement.id,
    requirementStatus: requirement.status,
    urlBidId,
    onBidIdChange: (bidId) => setQueryParams({ bidId }),
  });
  const isWide = useMediaQuery("(min-width: 1280px)", false);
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

  const mainColumn = (
    <div className={cn("min-w-0 flex-1", isPage ? "space-y-5" : "bg-background")}>
      <motion.div
        {...(isPage ? {} : { initial: { opacity: 0, y: 8 } })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(isPage ? "w-full space-y-5" : "mx-auto max-w-3xl px-5 py-5 lg:px-7")}
      >
        {!isPage && backHref ? (
          <Link
            href={backHref}
            className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> All requirements
          </Link>
        ) : !isPage ? (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 flex items-center gap-1 text-xs font-medium text-muted-foreground lg:hidden"
          >
            <ArrowLeft className="size-3.5" /> Back to load list
          </button>
        ) : null}

        {serverError ? (
          <AttentionAlert className={cn(isPage ? undefined : "mb-4 rounded-2xl px-4 py-3")}>
            {serverError}
          </AttentionAlert>
        ) : null}

        {isPage ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <RequirementHighlightCard
              index={0}
              tone="blue"
              label="Current stage"
              value={
                requirement.status === "AUCTION_LIVE" || requirement.status === "PUBLISHED"
                  ? "Live Auction"
                  : requirement.status === "CURATED" || requirement.status === "AUCTION_CLOSED"
                    ? "Rates Ready"
                    : requirement.status === "INDENT_CREATED"
                      ? "In Transit"
                      : REQUIREMENT_STATUS_LABELS[requirement.status]
              }
              caption={
                requirement.publishedAt
                  ? `Live since ${formatDateTime(requirement.publishedAt)}`
                  : `Updated ${formatDateTime(requirement.updatedAt)}`
              }
              icon={requirement.status === "AWARDED" || requirement.status === "INDENT_CREATED" ? Trophy : Sparkles}
            />
            <RequirementHighlightCard
              index={1}
              tone="green"
              label="Pickup schedule"
              value={formatDate(requirement.timing.pickupAt)}
              caption={formatDateTime(requirement.timing.pickupAt)}
              icon={CalendarClock}
            />
            <RequirementHighlightCard
              index={2}
              tone="amber"
              label="Load & vehicle"
              value={`${requirement.quantity} ${requirement.quantityUnit}`}
              caption={VEHICLE_TYPE_LABELS[requirement.vehicleType]}
              imageSrc={clientAssets.kpiDashboardTotalLoads}
            />
            <RequirementHighlightCard
              index={3}
              tone="violet"
              label="Deliver by"
              value={
                requirement.timing.deliveryBy
                  ? formatDate(requirement.timing.deliveryBy)
                  : "Flexible"
              }
              caption={`${requirement.timing.bidDurationHours}h auction window`}
              imageSrc={clientAssets.kpiDashboardUpcoming}
            />
          </div>
        ) : null}

        {isDraft ? (
          <div
            className={cn(
              "flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
              isPage
                ? "rounded-3xl border border-[#FACC15]/60 bg-gradient-to-r from-[#FFFBEB] via-white to-amber-50/70 shadow-[0_14px_34px_-22px_rgba(234,179,8,0.45)]"
                : "mb-6 rounded-xl border border-amber-500/35 bg-amber-500/10",
            )}
          >
            <div className="flex items-start gap-3.5">
              {isPage ? (
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#FACC15] text-[#0F172A] shadow-xs">
                  <Rocket className="size-5" aria-hidden />
                </span>
              ) : null}
              <div>
                <p className={cn("text-sm font-semibold", isPage ? "text-[#0F172A]" : "text-foreground")}>
                  Next step: publish this load
                </p>
                <p className={cn("mt-0.5 text-xs", isPage ? "text-slate-600" : "text-muted-foreground")}>
                  Review the lane and cargo below, then publish so verified carriers can compete for your freight.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {connected && showFormPanel ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEdit}
                  className={isPage ? "rounded-full border-slate-200 bg-white hover:bg-slate-50" : undefined}
                >
                  <PencilLine /> Edit draft
                </Button>
              ) : null}
              {canCancel ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={lifecycleBusy}
                  onClick={onCancel}
                  className={cn("hover:text-destructive", isPage && "rounded-full")}
                >
                  <Ban /> Discard
                </Button>
              ) : null}
              {connected ? (
                <FocusCta>
                  <Button
                    variant="brand"
                    size="sm"
                    disabled={lifecycleBusy}
                    onClick={onPublish}
                    className={
                      isPage
                        ? "rounded-full bg-[#FACC15] px-5 font-semibold text-[#0F172A] shadow-sm hover:bg-[#eab308]"
                        : undefined
                    }
                  >
                    <Rocket /> Publish load
                  </Button>
                </FocusCta>
              ) : null}
            </div>
          </div>
        ) : null}

        {requirement.status === "AWARDED" || requirement.status === "INDENT_CREATED" ? (
          <div
            className={cn(
              "flex flex-col gap-2 px-5 py-4 text-sm sm:flex-row sm:items-center sm:gap-3.5",
              isPage
                ? "rounded-3xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-teal-50/60 text-emerald-900 shadow-[0_14px_34px_-22px_rgba(16,185,129,0.35)]"
                : "mb-6 rounded-xl border border-success/30 bg-success/10 text-success",
            )}
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-2xl",
                isPage ? "bg-emerald-100 text-emerald-700" : "",
              )}
            >
              <Trophy className="size-5 shrink-0" />
            </span>
            <div className="min-w-0">
              {requirement.tmsHandoff?.status === "SUCCEEDED" ? (
                <p className="font-medium">
                  Handed off to operations
                  {requirement.tmsHandoff.indentNumber || requirement.tmsHandoff.indentRef
                    ? ` · TMS indent ${requirement.tmsHandoff.indentNumber ?? requirement.tmsHandoff.indentRef}`
                    : ""}
                  .
                </p>
              ) : requirement.tmsHandoff?.status === "FAILED" ? (
                <p className="font-medium">
                  Award recorded; TMS handoff failed. Operations will retry sync automatically.
                </p>
              ) : (
                <p className="font-medium">Awarded — syncing indent with operations…</p>
              )}
            </div>
          </div>
        ) : null}
        {requirement.status === "CANCELLED" || requirement.status === "CLOSED" ? (
          <div
            className={cn(
              "px-5 py-3.5 text-sm",
              isPage
                ? "rounded-3xl border border-slate-200/80 bg-white text-slate-600 shadow-xs"
                : "mb-6 rounded-xl border border-border bg-muted/60 text-muted-foreground",
            )}
          >
            This load is {REQUIREMENT_STATUS_LABELS[requirement.status].toLowerCase()}. No further bidding is
            possible.
          </div>
        ) : null}

        <article className={cardSurface}>
          {isPage ? (
            <>
              <RequirementLaneBanner
                routeTitle={requirement.routeCitySummary || requirement.title}
                badges={
                  <>
                    <RequirementStatusBadge status={requirement.status} />
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(requirement.id);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1500);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#FACC15] backdrop-blur-sm transition hover:bg-white/15"
                      title="Copy load ID"
                    >
                      <Copy className="size-3" />
                      {copied ? "Copied" : formatRequirementRef(requirement.id)}
                    </button>
                  </>
                }
                actions={
                  !isDraft && canCancel ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={lifecycleBusy}
                      onClick={onCancel}
                      className="rounded-full border-white/25 bg-white/10 text-white backdrop-blur-sm hover:border-rose-300/60 hover:bg-rose-500/20 hover:text-white"
                    >
                      <Ban className="size-3.5" /> Cancel load
                    </Button>
                  ) : null
                }
                subtitle={
                  <>
                    <span className="tabular-nums">Updated {formatDateTime(requirement.updatedAt)}</span>
                    {requirement.publishedAt ? (
                      <span className="tabular-nums">· Live since {formatDateTime(requirement.publishedAt)}</span>
                    ) : null}
                    <span>· {requirement.singleTruck ? "Single truck" : "Multiple trucks"}</span>
                  </>
                }
              />
              <RequirementLifecycleStepper status={requirement.status} />
            </>
          ) : (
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
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground transition hover:bg-muted"
                      title="Copy load ID"
                    >
                      <Copy className="size-3" />{" "}
                      {copied ? "Copied" : formatRequirementRef(requirement.id)}
                    </button>
                  </div>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                    <RouteSummaryInline summary={requirement.title} />
                  </h2>
                  <p className="mt-2 text-xs tabular-nums text-muted-foreground">
                    Updated {formatDateTime(requirement.updatedAt)}
                    {requirement.publishedAt ? ` · Live since ${formatDateTime(requirement.publishedAt)}` : ""}
                  </p>
                </div>
                {!isDraft && (
                  <div className="flex flex-wrap gap-2">
                    {canCancel ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={lifecycleBusy}
                        onClick={onCancel}
                        className="hover:text-destructive"
                      >
                        <Ban /> Cancel load
                      </Button>
                    ) : null}
                  </div>
                )}
              </div>
            </header>
          )}

          {isCurated ? (
            <div className={cn("px-5 py-3.5 sm:px-6", isPage ? "bg-gradient-to-b from-white to-slate-50/35" : "border-b border-border")}>
              {isPage ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Requirement sections">
                    {(
                      [
                        { value: "rates" as const, label: "Carrier rates", icon: Sparkles },
                        { value: "overview" as const, label: "Load details", icon: Package },
                      ] as const
                    ).map((tab) => {
                      const TabIcon = tab.icon;
                      const active = detailTab === tab.value;
                      return (
                        <button
                          key={tab.value}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setDetailTab(tab.value)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50",
                            active
                              ? "bg-[#FACC15] text-[#0F172A] shadow-sm"
                              : "border border-slate-200/80 bg-slate-50/70 text-slate-700 hover:bg-slate-100",
                          )}
                        >
                          <TabIcon className="size-3.5" aria-hidden />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    {detailTab === "rates"
                      ? "Broker-curated all-in freight rates ready to award"
                      : "Lane, schedule, cargo, and vehicle details"}
                  </p>
                </div>
              ) : (
                <AnimatedTabs<RequirementDetailTab>
                  size="sm"
                  value={detailTab}
                  onChange={setDetailTab}
                  tabs={[
                    { value: "overview", label: "Load details" },
                    { value: "rates", label: "Carrier rates" },
                  ]}
                />
              )}
            </div>
          ) : null}

          {showOverviewBody ? (
            <>
              <div className={cn("px-5 py-5 sm:px-6", !isPage && "border-b border-border")}>
                <p
                  className={cn(
                    "mb-3 text-[11px] font-semibold uppercase tracking-wide",
                    isPage ? "text-slate-500" : "text-muted-foreground",
                  )}
                >
                  Corridor &amp; transit lane
                </p>
                <div
                  className={cn(
                    isPage &&
                      "rounded-2xl border border-slate-100 bg-gradient-to-r from-slate-50/90 via-white to-slate-50/90 p-4 sm:p-5",
                  )}
                >
                  <RouteVisual pickup={requirement.pickup} destination={requirement.destination} />
                </div>
              </div>

              {!isPage ? (
                <>
                  <dl className="grid grid-cols-2 gap-4 border-b border-border px-5 py-4 text-sm sm:grid-cols-4">
                    <Fact label="Pickup" value={formatDateTime(requirement.timing.pickupAt)} />
                    <Fact label="Deliver by" value={formatDateTime(requirement.timing.deliveryBy)} />
                    <Fact
                      label="Load volume"
                      value={`${requirement.quantity} ${requirement.quantityUnit}`}
                    />
                    <Fact label="Vehicle" value={VEHICLE_TYPE_LABELS[requirement.vehicleType]} />
                  </dl>
                  <div className="space-y-3 px-5 py-4 text-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Cargo &amp; notes
                    </p>
                    <p className="leading-relaxed">{requirement.materialDescription}</p>
                    {requirement.vehicleRequirements ? (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Vehicle needs:</span>{" "}
                        {requirement.vehicleRequirements}
                      </p>
                    ) : null}
                    {requirement.additionalInstructions ? (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Instructions:</span>{" "}
                        {requirement.additionalInstructions}
                      </p>
                    ) : null}
                    {requirement.clientBudgetInr ? (
                      <p className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-brand/25 bg-brand/5 px-3 py-2 text-sm">
                        <Lock className="size-3.5 shrink-0 text-brand" />
                        <span>
                          <span className="font-medium text-foreground">Your budget (private):</span>{" "}
                          <span className="font-mono font-semibold tabular-nums">
                            {formatInr(requirement.clientBudgetInr)}
                          </span>
                        </span>
                      </p>
                    ) : null}
                  </div>
                </>
              ) : null}
            </>
          ) : (
            <div className={cn("px-5 py-4 text-xs sm:px-6", isPage ? "text-slate-600" : "text-muted-foreground")}>
              Select a broker-quoted carrier rate below to award this requirement and trigger indent creation.
            </div>
          )}
        </article>

        {isPage && showOverviewBody ? (
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                  <Package className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">Cargo &amp; material</h3>
                  <p className="text-xs text-slate-500">
                    {requirement.singleTruck ? "Single truck shipment" : "Multi-truck shipment"}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {requirement.materialDescription}
              </p>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-blue-100 text-blue-600">
                  <ClipboardList className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">Vehicle &amp; handling notes</h3>
                  <p className="text-xs text-slate-500">Truck configuration and instructions</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {[requirement.vehicleRequirements, requirement.additionalInstructions]
                  .filter(Boolean)
                  .join(" · ") || "Standard loading and unloading."}
              </p>
            </section>
          </div>
        ) : null}

        {isCurated && detailTab === "rates" ? (
          <div className={cn(cardSurface, "px-5 py-5 sm:px-6 sm:py-6")}>
            <ClientCuratedCarrierOffers
              layout="desk"
              requirementId={requirement.id}
              onAwarded={() => {
                void onRequirementSelect?.(requirement.id);
              }}
            />
          </div>
        ) : null}

        {!isPage && isDraft ? (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Carrier offers appear here after you publish this load.
          </p>
        ) : null}

        {!isPage &&
        showOverviewBody &&
        (requirement.status === "PUBLISHED" ||
          requirement.status === "AUCTION_LIVE" ||
          requirement.status === "AUCTION_CLOSED") ? (
          <div className="mt-8 rounded-xl border border-border bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
            Our operations team is running a carrier auction for this load. You will see broker-quoted
            carrier rates here when curation is complete — open the{" "}
            <strong className="font-medium text-foreground">Carrier rates</strong> tab when ready.
          </div>
        ) : null}

        {bids.showBids ? (
          <section
            className={cn(isPage ? cardSurface : "mt-8 border-t border-border pt-6", isPage && "p-5")}
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3
                  className={cn(
                    "flex items-center gap-2 text-base font-semibold",
                    isPage ? "text-[#0F172A]" : undefined,
                  )}
                >
                  <Gauge className={cn("size-4", isPage ? "text-[#FACC15]" : "text-brand")} /> Carrier
                  offers
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                      isPage ? "bg-slate-100 text-slate-600" : "rounded-md bg-muted text-muted-foreground",
                    )}
                  >
                    {bids.items.length}
                  </span>
                </h3>
                <p className={cn("mt-1 text-xs", isPage ? "text-slate-500" : "text-muted-foreground")}>
                  Compare landed prices. Select a row to open the deal room{isWide ? " on the right" : ""}.
                </p>
              </div>
              {requirement.status === "PUBLISHED" || requirement.status === "AUCTION_LIVE" ? (
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-[11px] font-medium",
                    isPage ? "text-emerald-700" : "text-muted-foreground",
                  )}
                >
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  Live · refreshes automatically
                </span>
              ) : null}
            </div>
            <BidLeaderboard state={bids} budgetInr={requirement.clientBudgetInr} />
          </section>
        ) : null}

        {!isPage ? <div className="h-6" /> : null}
      </motion.div>
    </div>
  );

  return (
    <div
      className={cn(
        "flex min-w-0",
        isPage ? "w-full flex-col gap-5 xl:flex-row xl:items-start" : "flex-1",
      )}
    >
      {mainColumn}

      {bids.showBids && isWide ? (
        <aside
          className={cn(
            "flex shrink-0 flex-col",
            isPage
              ? "xl:sticky xl:top-4 xl:max-h-[calc(100dvh-11rem)] xl:w-[400px] xl:overflow-hidden xl:rounded-3xl xl:border xl:border-slate-200/80 xl:bg-white xl:shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] 2xl:w-[420px]"
              : "w-[380px] border-l border-border bg-card 2xl:w-[420px]",
          )}
        >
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

function Fact({ label, value, page }: { label: string; value: string; page?: boolean }) {
  return (
    <div
      className={cn(
        page && "rounded-2xl border border-slate-100 bg-slate-50/75 px-3.5 py-2.5",
      )}
    >
      <dt
        className={cn(
          "text-[10px] font-semibold uppercase tracking-[0.14em]",
          page ? "text-slate-500" : "text-muted-foreground",
        )}
      >
        {label}
      </dt>
      <dd className={cn("mt-0.5 truncate text-sm font-semibold tabular-nums", page ? "text-[#0F172A]" : undefined)}>
        {value}
      </dd>
    </div>
  );
}
