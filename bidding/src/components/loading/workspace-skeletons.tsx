import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const VENDOR_WORKSPACE_CANVAS =
  "relative z-[1] min-h-0 flex-1 grow border-t border-slate-200/90 bg-[#F4F7FB] px-4 pb-10 pt-6 lg:px-8 lg:pt-8";

const CLIENT_WORKSPACE_CANVAS =
  "relative z-[1] min-h-[calc(100dvh-17rem)] flex-1 border-t border-slate-200/90 bg-[#F4F7FB] px-4 pb-10 pt-6 lg:px-8 lg:pt-8";

export function ShellHeroSkeleton() {
  return (
    <div className="relative min-h-[220px] shrink-0 overflow-hidden bg-[#0B132B] lg:min-h-[248px]">
      <Skeleton className="absolute inset-0 rounded-none bg-white/10" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pb-10 pt-5 lg:px-8 lg:pt-6">
        <div className="flex justify-end gap-3">
          <Skeleton className="h-9 w-56 rounded-full bg-white/15" />
          <Skeleton className="size-9 rounded-full bg-white/15" />
        </div>
        <div className="flex items-start gap-4">
          <Skeleton className="size-14 shrink-0 rounded-2xl bg-white/15" />
          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <Skeleton className="h-9 w-64 max-w-full rounded-lg bg-white/15" />
            <Skeleton className="h-4 w-80 max-w-full rounded bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function KpiGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="size-16 shrink-0 rounded-2xl sm:size-[4.5rem]" />
        </div>
      ))}
    </div>
  );
}

export function TripCardSkeleton({ count = 2 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-36" />
            </div>
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-5 h-14 w-full max-w-3xl rounded-xl" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
        </li>
      ))}
    </>
  );
}

export function LoadBoardRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, idx) => (
        <li key={idx} className="border-t border-slate-100 px-4 py-4 first:border-t-0 sm:px-5">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto] sm:items-center">
            <div className="space-y-2">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-3.5 w-40" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
            </div>
            <Skeleton className="h-10 w-28 justify-self-end rounded-full" />
          </div>
        </li>
      ))}
    </>
  );
}

export function FleetRowSkeleton({ count = 3, tall }: { count?: number; tall?: boolean }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4">
            <Skeleton className={cn("size-16 shrink-0 rounded-xl", !tall && "size-14")} />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3.5 w-48" />
            </div>
            <Skeleton className="h-7 w-16 rounded-full" />
          </div>
        </li>
      ))}
    </>
  );
}

export function RequirementRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="border-t border-slate-100 px-5 py-4 first:border-t-0">
          <div className="grid grid-cols-[3rem_1fr] items-center gap-3 md:grid-cols-[1.65fr_8rem_7rem_9rem]">
            <Skeleton className="size-10 rounded-xl" />
            <div className="col-span-full space-y-2 md:col-span-1">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </li>
      ))}
    </>
  );
}

export function RequirementListPaneSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, idx) => (
        <li key={idx} className="border-b border-border px-4 py-3">
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </li>
      ))}
    </>
  );
}

export function TableRowsSkeleton({
  rows = 5,
  columns = 7,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <tr key={i}>
          <td colSpan={columns} className="border-t border-slate-100 px-3 py-0">
            <div className="flex h-14 items-center gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 flex-1 max-w-[12rem]" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="ml-auto h-6 w-16 rounded-full" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

export function FormCardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function TripDetailSkeleton() {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-2 h-4 w-64" />
        <Skeleton className="mt-4 h-8 w-28 rounded-full" />
      </section>
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  );
}

export function WorkspaceCanvasSkeleton() {
  return (
    <div className={cn(VENDOR_WORKSPACE_CANVAS, "space-y-5")}>
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <KpiGridSkeleton />
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <Skeleton className="h-9 w-full max-w-md rounded-full" />
          </div>
          <ul className="divide-y divide-slate-100 p-4">
            <LoadBoardRowSkeleton count={3} />
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ConsolePageLoading({ persona = "vendor" }: { persona?: "client" | "vendor" }) {
  const canvasClass = persona === "client" ? CLIENT_WORKSPACE_CANVAS : VENDOR_WORKSPACE_CANVAS;

  return (
    <div
      className={cn(
        persona === "client" ? "persona-client" : "persona-vendor",
        "flex h-dvh w-full overflow-hidden bg-[#0B132B] text-white lg:flex-row",
      )}
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <aside className="relative hidden h-dvh w-[230px] shrink-0 bg-[#0B132B] lg:flex lg:flex-col">
        <div className="border-b border-white/10 px-4 py-5">
          <Skeleton className="h-8 w-32 rounded-lg bg-white/10" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/10" />
          ))}
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#F4F7FB]">
        <ShellHeroSkeleton />
        <div className={cn(canvasClass, "space-y-5")}>
          <div className="mx-auto w-full max-w-6xl space-y-5">
            <KpiGridSkeleton count={persona === "client" ? 4 : 4} />
            <Skeleton className="h-[min(24rem,50vh)] w-full rounded-3xl" />
          </div>
        </div>
      </div>
    </div>
  );
}