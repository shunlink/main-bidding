"use client";

import {
  ArrowRight,
  Calendar,
  Clock,
  Layers,
  Loader2,
  Phone,
  SearchCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { RequirementRowSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { FocusCta } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { motion, useReducedMotion } from "motion/react";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import type { ClientRequirementListItem, RequirementStatus } from "@/features/client-requirements/types";
import { formatDate } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

function cargoSubline(item: ClientRequirementListItem) {
  const qty = `${item.quantity} ${item.quantityUnit}`;
  const material = item.materialDescription.trim();
  if (material) {
    const short = material.length > 52 ? `${material.slice(0, 49).trim()}…` : material;
    const firstSegment = short.split(/[.;]/)[0]?.trim() ?? short;
    return `${firstSegment} · ${qty}`;
  }
  return `${VEHICLE_TYPE_LABELS[item.vehicleType]} · ${qty}`;
}

function statusChip(
  status: RequirementStatus,
  bidCount: number,
): {
  label: string;
  className: string;
  icon: ReactNode;
} | null {
  switch (status) {
    case "AUCTION_LIVE":
      return {
        label: "Live – Receiving Bids",
        className: "border-dashed border-sky-300/90 bg-sky-50 text-sky-900",
        icon: <Loader2 className="size-3.5 shrink-0 animate-spin" />,
      };
    case "CURATED":
      if (bidCount > 0) {
        return {
          label: `${bidCount} ${bidCount === 1 ? "Bid" : "Bids"} Received`,
          className: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
          icon: <Layers className="size-3.5 shrink-0" />,
        };
      }
      return {
        label: "Ready to Award",
        className: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
        icon: <Layers className="size-3.5 shrink-0" />,
      };
    case "AUCTION_CLOSED":
      if (bidCount > 0) {
        return {
          label: `${bidCount} ${bidCount === 1 ? "Bid" : "Bids"} Received`,
          className: "border-emerald-200/90 bg-emerald-50 text-emerald-800",
          icon: <Layers className="size-3.5 shrink-0" />,
        };
      }
      return {
        label: "In Review",
        className: "border-amber-200/90 bg-amber-50 text-amber-900",
        icon: <SearchCheck className="size-3.5 shrink-0" />,
      };
    case "AWARDED":
    case "INDENT_CREATED":
      return {
        label: "In Transit",
        className: "border-violet-200/90 bg-violet-50 text-violet-900",
        icon: <Truck className="size-3.5 shrink-0" />,
      };
    case "PUBLISHED":
      return {
        label: "Published",
        className: "border-slate-200 bg-slate-50 text-slate-700",
        icon: <Clock className="size-3.5 shrink-0" />,
      };
    case "DRAFT":
      return {
        label: "Draft",
        className: "border-slate-200 bg-slate-50 text-slate-600",
        icon: <Clock className="size-3.5 shrink-0" />,
      };
    case "CLOSED":
      return {
        label: "Closed",
        className: "border-slate-200 bg-slate-100 text-slate-600",
        icon: <Clock className="size-3.5 shrink-0" />,
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "border-rose-200/90 bg-rose-50 text-rose-800",
        icon: <Clock className="size-3.5 shrink-0" />,
      };
    default:
      return null;
  }
}

function rowAction(
  status: RequirementStatus,
  bidCount: number,
): { label: string; emphasis: boolean } {
  switch (status) {
    case "CURATED":
    case "AUCTION_CLOSED":
      if (status === "CURATED" || bidCount > 0) {
        return { label: "Compare & Award", emphasis: true };
      }
      return { label: "Review", emphasis: false };
    case "AUCTION_LIVE":
      return { label: "View Bids", emphasis: false };
    case "AWARDED":
    case "INDENT_CREATED":
      return { label: "Track Shipment", emphasis: false };
    case "DRAFT":
      return { label: "Continue", emphasis: false };
    default:
      return { label: "Open", emphasis: false };
  }
}

function requirementHref(companyId: string, item: ClientRequirementListItem) {
  const tab =
    item.status === "CURATED" || item.status === "AUCTION_CLOSED" ? "&tab=rates" : "";
  return linkPath(
    `/client/requirements/${encodeURIComponent(item.id)}?companyId=${encodeURIComponent(companyId)}${tab}`,
  );
}

function RecentRequirementRow({
  companyId,
  item,
  index,
}: {
  companyId: string;
  item: ClientRequirementListItem;
  index: number;
}) {
  const chip = statusChip(item.status, item.bidCount);
  const action = rowAction(item.status, item.bidCount);
  const href = requirementHref(companyId, item);
  const pickupLabel = item.pickupAt ? formatDate(item.pickupAt) : null;
  const reduceMotion = useReducedMotion();
  const live = item.status === "AUCTION_LIVE";

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="border-t border-slate-100 first:border-t-0"
    >
      <div className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition hover:bg-slate-50/60 md:grid-cols-[minmax(0,1.65fr)_minmax(8.5rem,auto)_minmax(7.25rem,auto)_minmax(8.75rem,10.5rem)] md:gap-4 md:px-5 md:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/25 bg-[#FFFBEB] text-[#D97706]">
            <Phone className="size-[18px]" strokeWidth={2.15} />
          </span>
          <div className="min-w-0">
            <RouteSummaryInline
              summary={item.routeCitySummary}
              className="text-[15px] font-semibold leading-snug text-slate-900"
            />
            <p className="mt-0.5 truncate text-xs text-slate-500">{cargoSubline(item)}</p>
          </div>
        </div>

        {chip ? (
          <motion.span
            animate={
              live && !reduceMotion
                ? { boxShadow: ["0 0 0 0 rgba(14,165,233,0)", "0 0 0 4px rgba(14,165,233,0.25)", "0 0 0 0 rgba(14,165,233,0)"] }
                : undefined
            }
            transition={
              live && !reduceMotion
                ? { duration: 2, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }
                : undefined
            }
            className={cn(
              "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold md:justify-self-start",
              chip.className,
            )}
          >
            {chip.icon}
            {chip.label}
          </motion.span>
        ) : (
          <span className="hidden md:block" />
        )}

        {pickupLabel ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 md:justify-self-start">
            <Calendar className="size-3.5 shrink-0 text-slate-400" />
            Pickup: {pickupLabel}
          </span>
        ) : (
          <span className="hidden text-xs text-slate-400 md:block">Pickup: —</span>
        )}

        {action.emphasis ? (
          <FocusCta>
            <Link
              href={href}
              className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#f5c518] px-4 py-2 text-xs font-semibold text-[#1a1400] shadow-sm transition hover:bg-[#ffd84a] md:w-auto md:justify-self-end"
            >
              {action.label}
              <ArrowRight className="size-3.5" />
            </Link>
          </FocusCta>
        ) : (
          <Link
            href={href}
            className="inline-flex w-full items-center justify-center gap-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50 md:w-auto md:justify-self-end"
          >
            {action.label}
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
    </motion.li>
  );
}

export function ClientDashboardRecentRequirements({
  companyId,
  items,
  loading,
  viewAllHref,
}: {
  companyId: string;
  items: ClientRequirementListItem[];
  loading: boolean;
  viewAllHref: string;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_16px_40px_-28px_rgba(15,23,42,0.35)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 md:px-5">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          <Clock className="size-4 text-slate-500" />
          Recent Requirements
        </h3>
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#0F172A]"
        >
          View All Requirements
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      <AsyncSection
        loading={loading}
        skeleton={<ul><RequirementRowSkeleton count={3} /></ul>}
      >
        <ul>
          {items.map((item, idx) => (
            <RecentRequirementRow key={item.id} companyId={companyId} item={item} index={idx} />
          ))}
          {items.length === 0 ? (
            <li className="p-4">
              <MotionEmptyState
                title="No requirements yet"
                description="Create your first load to get started."
              />
            </li>
          ) : null}
        </ul>
      </AsyncSection>
    </section>
  );
}