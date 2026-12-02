"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronsUpDown,
  Layers,
  Loader2,
  Phone,
  MoreVertical,
  Package,
  Play,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { ClientEmptyPanel } from "@/components/ui/client-empty-panel";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import {
  bidsPill,
  cargoLine,
  formatRequirementRef,
  requirementDetailPath,
  requirementRowAction,
  requirementStatusBadgeClass,
  requirementStatusLabel,
} from "@/features/client-requirements/requirement-row-presenter";
import type { ClientRequirementListItem, RequirementsListQuery } from "@/features/client-requirements/types";
import { formatDate } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type ShipperRequirementsTableProps = {
  companyId: string;
  items: ClientRequirementListItem[];
  loading: boolean;
  query: RequirementsListQuery;
  onSortChange: (patch: Partial<RequirementsListQuery>) => void;
  /** When true, omits outer card chrome (parent provides border). */
  embedded?: boolean;
};

function SortHeader({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 text-left text-[12px] font-semibold text-[#0F172A] hover:text-[#2563EB]",
        active && "text-[#2563EB]",
      )}
    >
      {label}
      <ChevronsUpDown className="size-3.5 opacity-60" />
    </button>
  );
}

function StatusIcon({ status }: { status: ClientRequirementListItem["status"] }) {
  if (status === "AUCTION_LIVE" || status === "PUBLISHED") {
    return <Play className="size-3" />;
  }
  if (status === "CURATED" || status === "AUCTION_CLOSED") {
    return <Layers className="size-3" />;
  }
  if (status === "INDENT_CREATED") {
    return <Truck className="size-3" />;
  }
  if (status === "AWARDED") {
    return <CheckCircle2 className="size-3" />;
  }
  return <Package className="size-3" />;
}

export function ShipperRequirementsTable({
  companyId,
  items,
  loading,
  query,
  onSortChange,
  embedded = false,
}: ShipperRequirementsTableProps) {
  function toggleSort(field: RequirementsListQuery["sortBy"]) {
    if (query.sortBy !== field) {
      onSortChange({ sortBy: field, sortDir: "desc" });
      return;
    }
    onSortChange({ sortDir: query.sortDir === "asc" ? "desc" : "asc" });
  }

  return (
    <div
      className={cn(
        embedded ? "overflow-hidden bg-white" : "overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)]",
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead className="border-b border-slate-200/80 bg-[#F8FAFC]">
            <tr>
              <th className="px-4 py-3 font-medium">
                <SortHeader
                  label="Requirement"
                  active={query.sortBy === "updatedAt"}
                  onClick={() => toggleSort("updatedAt")}
                />
              </th>
              <th className="px-4 py-3 font-medium text-[12px] font-semibold text-[#0F172A]">
                Cargo &amp; vehicle
              </th>
              <th className="px-4 py-3 font-medium text-[12px] font-semibold text-[#0F172A]">Bids</th>
              <th className="px-4 py-3 font-medium">
                <SortHeader
                  label="Pickup date"
                  active={query.sortBy === "pickupAt"}
                  onClick={() => toggleSort("pickupAt")}
                />
              </th>
              <th className="px-4 py-3 font-medium">
                <SortHeader
                  label="Status"
                  active={query.sortBy === "status"}
                  onClick={() => toggleSort("status")}
                />
              </th>
              <th className="px-4 py-3 text-right text-[12px] font-semibold text-[#0F172A]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {loading && items.length === 0 ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="h-14 animate-pulse bg-slate-50/80" />
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6">
                  <ClientEmptyPanel
                    icon={<Package className="size-8" />}
                    title="No requirements match your filters"
                    description="Try clearing search or status filters, or create a new requirement."
                  />
                </td>
              </tr>
            ) : (
              items.map((item) => {
                  const bids = bidsPill(item.status, item.bidCount);
                  const action = requirementRowAction(item.status, item.bidCount);
                  const href = linkPath(requirementDetailPath(companyId, item));
                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#FACC15]/20 text-[#D97706]">
                            <Phone className="size-3.5" strokeWidth={2} />
                          </span>
                          <div className="min-w-0">
                            <RouteSummaryInline
                              summary={item.routeCitySummary}
                              className="text-[13px] font-semibold text-[#0F172A]"
                            />
                            <p className="mt-0.5 text-[11px] font-medium tabular-nums text-slate-400">
                              {formatRequirementRef(item.id)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="flex items-center gap-1.5 font-medium text-slate-800">
                          <Package className="size-3.5 text-slate-400" />
                          {cargoLine(item)}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-slate-500">
                          <Truck className="size-3.5 text-slate-400" />
                          {VEHICLE_TYPE_LABELS[item.vehicleType]}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        {bids ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium",
                              bids.className,
                            )}
                          >
                            {item.status === "AUCTION_LIVE" ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <Layers className="size-3" />
                            )}
                            {bids.label}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 font-medium tabular-nums text-slate-700">
                          <Calendar className="size-3.5 text-slate-400" />
                          {formatDate(item.pickupAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold",
                            requirementStatusBadgeClass(item.status),
                          )}
                        >
                          <StatusIcon status={item.status} />
                          {requirementStatusLabel(item.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={href}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition",
                              action.emphasis
                                ? "bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
                                : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50",
                            )}
                          >
                            {action.label}
                            <ArrowRight className="size-3.5" />
                          </Link>
                          <Link
                            href={href}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="More actions"
                          >
                            <MoreVertical className="size-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}