import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardSummary } from "@/features/client-requirements/types";
import { cn } from "@/lib/utils";

type ClientDashboardSummaryProps = {
  summary: DashboardSummary;
  loading?: boolean;
};

function StatChip({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: number;
  emphasis?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums",
        emphasis
          ? "border-brand/35 bg-brand/10 text-brand"
          : "border-border bg-card text-muted-foreground",
      )}
    >
      <span className={cn(emphasis ? "text-foreground" : "")}>{value}</span>
      <span className="font-normal">{label}</span>
    </span>
  );
}

/** Orientation strip — explains the two-pane desk instead of competing KPI tiles. */
export function ClientDashboardSummary({
  summary,
  loading = false,
}: ClientDashboardSummaryProps) {
  const live = summary.byStatus.PUBLISHED;
  const drafts = summary.byStatus.DRAFT;

  return (
    <section
      aria-label="Deal desk orientation"
      className="border-b border-border bg-muted/25 px-4 py-3 sm:px-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 max-w-xl">
          <p className="text-sm font-semibold tracking-tight text-foreground">
            How this page works
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Step 1:</span> choose a load in the
            list on the left.{" "}
            <span className="font-medium text-foreground">Step 2:</span> review lane and cargo on
            the right, publish drafts, then compare carrier offers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-busy={loading}>
          {loading ? (
            <>
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </>
          ) : (
            <>
              <StatChip label="live" value={live} emphasis={live > 0} />
              <StatChip label="drafts" value={drafts} emphasis={drafts > 0 && live === 0} />
              <StatChip label="total loads" value={summary.total} />
              {summary.upcomingPickups > 0 ? (
                <StatChip label="pickups (7d)" value={summary.upcomingPickups} />
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
