"use client";

import { useMemo, useState } from "react";

import { DEFAULT_PAGE_SIZE } from "./constants";
import { paginateRequirements } from "./list-utils";
import type {
  ClientRequirementListItem,
  RequirementsListQuery,
} from "./types";

const DEFAULT_QUERY: RequirementsListQuery = {
  search: "",
  status: "ALL",
  vehicleType: "ALL",
  sortBy: "pickupAt",
  sortDir: "desc",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

export function useRequirementsListState(items: ClientRequirementListItem[]) {
  const [query, setQuery] = useState<RequirementsListQuery>(DEFAULT_QUERY);

  const result = useMemo(
    () => paginateRequirements(items, query),
    [items, query],
  );

  const patchQuery = (patch: Partial<RequirementsListQuery>) => {
    setQuery((current) => ({ ...current, ...patch }));
  };

  return {
    query,
    patchQuery,
    result,
  };
}
