import type { LoadRequirement, Prisma } from "@prisma/client";
import Decimal from "decimal.js";

import type {
  ClientRequirementDetail,
  ClientRequirementListItem,
  RequirementLocation,
  RequirementTiming,
  VehicleType,
} from "@/features/client-requirements/types";

export type RouteDetailsJson = {
  pickup: RequirementLocation;
  destination: RequirementLocation;
};

export type TimingJson = RequirementTiming;

export function formatRouteSummary(origin: string, destination: string): string {
  return `${origin} → ${destination}`;
}

export function formatLocationSummary(location: RequirementLocation): string {
  const parts = [location.label];
  const locality = [location.city, location.state].filter(Boolean).join(", ");
  if (locality) parts.push(locality);
  if (location.pincode) parts.push(location.pincode);
  return parts.join(" · ");
}

export function parseRouteDetails(value: Prisma.JsonValue): RouteDetailsJson {
  const record = value as RouteDetailsJson;
  return {
    pickup: record.pickup ?? { label: "" },
    destination: record.destination ?? { label: "" },
  };
}

export function parseTiming(value: Prisma.JsonValue): TimingJson {
  const record = value as Partial<TimingJson> & { pickupAt?: string };
  return {
    pickupAt: record.pickupAt ?? "",
    deliveryBy: record.deliveryBy,
    bidDurationHours:
      typeof record.bidDurationHours === "number" && Number.isFinite(record.bidDurationHours)
        ? record.bidDurationHours
        : 0,
  };
}

function decimalToNumber(quantity: LoadRequirement["quantity"]): number {
  return new Decimal(quantity.toString()).toNumber();
}

function budgetToClientString(
  amount: LoadRequirement["clientBudgetAmount"],
): string | undefined {
  if (amount === null || amount === undefined) {
    return undefined;
  }
  return new Decimal(amount.toString()).toFixed(2);
}

export function toClientListItem(row: LoadRequirement): ClientRequirementListItem {
  const timing = parseTiming(row.timing);
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    routeSummary: formatRouteSummary(row.originSummary, row.destinationSummary),
    vehicleType: row.vehicleType as VehicleType,
    quantity: decimalToNumber(row.quantity),
    quantityUnit: row.quantityUnit,
    pickupAt: timing.pickupAt,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export type ClientDetailOptions = {
  includeClientBudget: boolean;
};

export function toClientDetail(
  row: LoadRequirement,
  options: ClientDetailOptions,
): ClientRequirementDetail {
  const route = parseRouteDetails(row.routeDetails);
  const timing = parseTiming(row.timing);
  const list = toClientListItem(row);

  return {
    ...list,
    pickup: route.pickup,
    destination: route.destination,
    timing,
    materialDescription: row.materialDescription,
    vehicleRequirements: row.vehicleRequirements,
    additionalInstructions: row.additionalInstructions ?? "",
    createdAt: row.createdAt.toISOString(),
    publishedAt: row.publishedAt?.toISOString(),
    version: row.version,
    singleTruck: row.singleTruck,
    ...(options.includeClientBudget
      ? { clientBudgetInr: budgetToClientString(row.clientBudgetAmount) }
      : {}),
  };
}

/** Vendor-safe projection — never includes client budget. */
export function toVendorDiscoveryFields(row: LoadRequirement) {
  const route = parseRouteDetails(row.routeDetails);
  const timing = parseTiming(row.timing);
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    routeSummary: formatRouteSummary(row.originSummary, row.destinationSummary),
    pickup: route.pickup,
    destination: route.destination,
    timing,
    materialDescription: row.materialDescription,
    quantity: decimalToNumber(row.quantity),
    quantityUnit: row.quantityUnit,
    vehicleType: row.vehicleType,
    vehicleRequirements: row.vehicleRequirements,
    additionalInstructions: row.additionalInstructions ?? "",
    singleTruck: row.singleTruck,
    publishedAt: row.publishedAt?.toISOString(),
  };
}
