import type { RequirementStatus } from "./types";
import type { RequirementsListQuery } from "./types";

/** Maps list filter tabs to the requirement statuses they include. */
export function requirementStatusesForFilter(
  status: RequirementsListQuery["status"],
): RequirementStatus[] | null {
  switch (status) {
    case "ALL":
      return null;
    case "PUBLISHED":
      return ["PUBLISHED", "AUCTION_LIVE"];
    case "CURATED":
      return ["CURATED", "AUCTION_CLOSED"];
    default:
      return [status];
  }
}

export function requirementMatchesStatusFilter(
  itemStatus: RequirementStatus,
  filter: RequirementsListQuery["status"],
): boolean {
  const statuses = requirementStatusesForFilter(filter);
  if (!statuses) return true;
  return statuses.includes(itemStatus);
}