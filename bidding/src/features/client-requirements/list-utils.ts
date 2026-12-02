import type {
  ClientRequirementListItem,
  RequirementsListQuery,
  RequirementsListResult,
  DashboardSummary,
  RequirementStatus,
} from "./types";
import { REQUIREMENT_STATUSES } from "./types";
import { requirementMatchesStatusFilter } from "./status-list-filter";
import { formatRequirementRef } from "./requirement-row-presenter";

function compareStrings(a: string, b: string, dir: "asc" | "desc") {
  const result = a.localeCompare(b, undefined, { sensitivity: "base" });
  return dir === "asc" ? result : -result;
}

export function filterAndSortRequirements(
  items: ClientRequirementListItem[],
  query: RequirementsListQuery,
): ClientRequirementListItem[] {
  const search = query.search.trim().toLowerCase();

  let filtered = items.filter((item) => {
    if (!requirementMatchesStatusFilter(item.status, query.status)) {
      return false;
    }
    if (query.vehicleType !== "ALL" && item.vehicleType !== query.vehicleType) {
      return false;
    }
    if (!search) {
      return true;
    }
    const haystack = [
      item.title,
      item.routeSummary,
      item.routeCitySummary,
      item.materialDescription,
      item.id,
      formatRequirementRef(item.id),
      item.status,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(search);
  });

  filtered = [...filtered].sort((a, b) => {
    switch (query.sortBy) {
      case "pickupAt":
        return compareStrings(a.pickupAt, b.pickupAt, query.sortDir);
      case "updatedAt":
        return compareStrings(a.updatedAt, b.updatedAt, query.sortDir);
      case "status":
        return compareStrings(a.status, b.status, query.sortDir);
      default:
        return 0;
    }
  });

  return filtered;
}

export function paginateRequirements(
  items: ClientRequirementListItem[],
  query: RequirementsListQuery,
): RequirementsListResult {
  const filtered = filterAndSortRequirements(items, query);
  const total = filtered.length;
  const start = (query.page - 1) * query.pageSize;
  const pageItems = filtered.slice(start, start + query.pageSize);

  return {
    items: pageItems,
    total,
    page: query.page,
    pageSize: query.pageSize,
  };
}

export function buildDashboardSummary(
  items: ClientRequirementListItem[],
): DashboardSummary {
  const byStatus = REQUIREMENT_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<RequirementStatus, number>,
  );

  const now = Date.now();
  const weekAhead = now + 7 * 24 * 60 * 60 * 1000;
  let upcomingPickups = 0;

  for (const item of items) {
    byStatus[item.status] += 1;
    const pickup = Date.parse(item.pickupAt);
    if (
      !Number.isNaN(pickup) &&
      pickup >= now &&
      pickup <= weekAhead &&
      item.status !== "CANCELLED" &&
      item.status !== "CLOSED"
    ) {
      upcomingPickups += 1;
    }
  }

  return {
    total: items.length,
    byStatus,
    upcomingPickups,
  };
}
