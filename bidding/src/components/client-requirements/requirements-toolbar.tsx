import type {
  RequirementsListQuery,
  RequirementStatus,
  VehicleType,
} from "@/features/client-requirements/types";
import {
  REQUIREMENT_STATUS_LABELS,
  VEHICLE_TYPE_LABELS,
} from "@/features/client-requirements/constants";
import { REQUIREMENT_STATUSES, VEHICLE_TYPES } from "@/features/client-requirements/types";
import { fieldControlClass } from "./form-field";

type RequirementsToolbarProps = {
  query: RequirementsListQuery;
  onQueryChange: (patch: Partial<RequirementsListQuery>) => void;
};

export function RequirementsToolbar({
  query,
  onQueryChange,
}: RequirementsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex-1 space-y-1">
        <label className="text-sm font-medium text-slate-800" htmlFor="req-search">
          Search
        </label>
        <input
          id="req-search"
          type="search"
          className={fieldControlClass}
          placeholder="Search by title, route, or ID"
          value={query.search}
          onChange={(event) =>
            onQueryChange({ search: event.target.value, page: 1 })
          }
        />
      </div>
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-2xl lg:grid-cols-4">
        <FilterSelect
          id="req-status-filter"
          label="Status"
          value={query.status}
          onChange={(value) =>
            onQueryChange({
              status: value as RequirementStatus | "ALL",
              page: 1,
            })
          }
          options={[
            { value: "ALL", label: "All statuses" },
            ...REQUIREMENT_STATUSES.map((status) => ({
              value: status,
              label: REQUIREMENT_STATUS_LABELS[status],
            })),
          ]}
        />
        <FilterSelect
          id="req-vehicle-filter"
          label="Vehicle"
          value={query.vehicleType}
          onChange={(value) =>
            onQueryChange({
              vehicleType: value as VehicleType | "ALL",
              page: 1,
            })
          }
          options={[
            { value: "ALL", label: "All types" },
            ...VEHICLE_TYPES.map((type) => ({
              value: type,
              label: VEHICLE_TYPE_LABELS[type],
            })),
          ]}
        />
        <FilterSelect
          id="req-sort-by"
          label="Sort by"
          value={query.sortBy}
          onChange={(value) =>
            onQueryChange({
              sortBy: value as RequirementsListQuery["sortBy"],
            })
          }
          options={[
            { value: "pickupAt", label: "Pickup date" },
            { value: "updatedAt", label: "Last updated" },
            { value: "status", label: "Status" },
          ]}
        />
        <FilterSelect
          id="req-sort-dir"
          label="Order"
          value={query.sortDir}
          onChange={(value) =>
            onQueryChange({
              sortDir: value as RequirementsListQuery["sortDir"],
            })
          }
          options={[
            { value: "desc", label: "Descending" },
            { value: "asc", label: "Ascending" },
          ]}
        />
      </div>
    </div>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-slate-800" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={fieldControlClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
