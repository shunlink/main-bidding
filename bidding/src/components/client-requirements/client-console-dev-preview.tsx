"use client";

import { useMemo, useState } from "react";

import { ClientRequirementsListView } from "@/components/client-requirements/client-requirements-list-view";
import { ClientDashboardDevHome } from "@/components/client-requirements/client-dashboard-dev-home";
import { DEFAULT_PAGE_SIZE } from "@/features/client-requirements/constants";
import { DEV_SAMPLE_REQUIREMENT_LIST } from "@/features/client-requirements/fixtures/dev-sample-requirements";
import {
  buildDashboardSummary,
  paginateRequirements,
} from "@/features/client-requirements/list-utils";
import type { RequirementsListQuery } from "@/features/client-requirements/types";
import { cn } from "@/lib/utils";

const DEFAULT_QUERY: RequirementsListQuery = {
  search: "",
  status: "ALL",
  vehicleType: "ALL",
  sortBy: "pickupAt",
  sortDir: "desc",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

type DevScreen = "requirements" | "dashboard";

/**
 * Fixture-driven client console for `/dev/client-console` (no API / auth).
 */
export function ClientConsoleDevPreview() {
  const [screen, setScreen] = useState<DevScreen>("requirements");
  const [query, setQuery] = useState<RequirementsListQuery>(DEFAULT_QUERY);
  const [search, setSearch] = useState("");

  const result = useMemo(() => {
    const merged = { ...query, search };
    return paginateRequirements(DEV_SAMPLE_REQUIREMENT_LIST, merged);
  }, [query, search]);

  const summary = useMemo(
    () => buildDashboardSummary(DEV_SAMPLE_REQUIREMENT_LIST),
    [],
  );

  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <div className="persona-client flex h-dvh flex-col overflow-hidden bg-[#0B132B] text-white lg:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-4 py-2">
          {(
            [
              ["requirements", "Requirements UI"],
              ["dashboard", "Dashboard UI"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setScreen(key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]",
                screen === key
                  ? "bg-[#FACC15] text-[#0F172A]"
                  : "text-slate-300 hover:bg-white/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {screen === "requirements" ? (
            <ClientRequirementsListView
              companyId="preview-company"
              summary={summary}
              loading={false}
              search={search}
              onSearchChange={setSearch}
              query={{ ...query, search }}
              onQueryChange={(patch) => setQuery((q) => ({ ...q, ...patch }))}
              result={result}
              totalPages={totalPages}
              showFormPanel
              onOpenCreate={() => {}}
            />
          ) : (
            <ClientDashboardDevHome companyId="preview-company" />
          )}
        </main>
      </div>
    </div>
  );
}