"use client";

import { ArrowRight, Gavel } from "lucide-react";
import Link from "next/link";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { TableRowsSkeleton } from "@/components/loading/workspace-skeletons";
import { FocusCta } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { StaggerRow } from "@/components/motion/stagger-list";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import type { VendorMyBidListItem } from "@/features/vendor/types";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";

export function VendorMyBidsTable({
  companyId,
  items,
  loading,
  compact = false,
}: {
  companyId: string;
  items: VendorMyBidListItem[];
  loading: boolean;
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500">
            <th className="px-4 py-3 font-medium">Route</th>
            <th className="px-4 py-3 font-medium">Your quote</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Updated</th>
            <th className="px-4 py-3 text-right font-medium"> </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <TableRowsSkeleton rows={compact ? 3 : 5} columns={5} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-4">
                <MotionEmptyState
                  icon={<Gavel className="size-7" aria-hidden />}
                  title="No quotes yet"
                  description="Open a load on the board and submit your rate."
                  action={
                    <Link
                      href={linkPath("/vendor/requirements")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-4 py-2 text-xs font-semibold text-[#0F172A]"
                    >
                      Open load board <ArrowRight className="size-3.5" />
                    </Link>
                  }
                />
              </td>
            </tr>
          ) : (
            items.map((row, index) => (
              <StaggerRow
                key={row.bidId}
                as="tr"
                index={index}
                className="border-t border-slate-100 hover:bg-slate-50/80"
              >
                <td className="px-4 py-3.5">
                  <p className="font-medium text-[#0F172A]">
                    <RouteSummaryInline summary={row.routeLabel} />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Pickup {formatDate(row.pickupAt)}</p>
                </td>
                <td className="px-4 py-3.5 font-mono tabular-nums text-[#0F172A]">
                  {row.vendorPriceInr != null ? formatInr(row.vendorPriceInr) : "—"}
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill tone={toneForStatus(row.offerStatus)}>
                    {humanizeStatus(row.offerStatus)}
                  </StatusPill>
                </td>
                <td className="px-4 py-3.5 tabular-nums text-slate-600">{formatDate(row.updatedAt)}</td>
                <td className="px-4 py-3.5 text-right">
                  <FocusCta highlight={row.offerStatus === "AWAITING_VENDOR"}>
                    <Link
                      href={linkPath(
                        `/vendor/requirements/${encodeURIComponent(row.requirementId)}?companyId=${encodeURIComponent(companyId)}`,
                      )}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#FACC15]/50"
                    >
                      Open <ArrowRight className="size-3.5" />
                    </Link>
                  </FocusCta>
                </td>
              </StaggerRow>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}