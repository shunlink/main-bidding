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

/** Common freight shorthand from TMS / indents when `city` stores IATA-style codes. */
const LOGISTICS_CITY_CODES: Record<string, string> = {
  AMD: "Ahmedabad",
  BLR: "Bengaluru",
  BOM: "Mumbai",
  CCU: "Kolkata",
  COK: "Kochi",
  DEL: "Delhi",
  GAU: "Guwahati",
  HYD: "Hyderabad",
  JAI: "Jaipur",
  LKO: "Lucknow",
  MAA: "Chennai",
  NGP: "Nagpur",
  PNQ: "Pune",
  VNS: "Varanasi",
  BHO: "Bhopal",
  IXC: "Chandigarh",
  PAT: "Patna",
};

export function displayCityName(name: string): string {
  const token = name.trim();
  if (!token) return token;
  return LOGISTICS_CITY_CODES[token.toUpperCase()] ?? token;
}

export function formatRouteSummary(origin: string, destination: string): string {
  return `${displayCityName(origin)} → ${displayCityName(destination)}`;
}

function isLikelyLocationCode(value: string): boolean {
  const token = value.trim();
  return /^[A-Z]{2,5}$/.test(token);
}

/** Human place name from route JSON label (before · or comma). */
function cityFromLocationLabel(location?: RequirementLocation): string | null {
  const label = location?.label?.trim();
  if (!label) return null;
  const candidate = label.split(/[·,]/)[0]?.trim();
  if (!candidate || isLikelyLocationCode(candidate)) return null;
  return candidate;
}

/** Picks a display city from stored summary text or structured location. */
export function primaryCityFromLocation(
  summary: string,
  location?: RequirementLocation,
): string {
  const fromJson = location?.city?.trim();
  if (fromJson && !isLikelyLocationCode(fromJson)) return fromJson;
  if (fromJson) {
    const fromLabel = cityFromLocationLabel(location);
    if (fromLabel) return fromLabel;
    return displayCityName(fromJson);
  }

  const fromLabel = cityFromLocationLabel(location);
  if (fromLabel) return fromLabel;

  const chunks = summary
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  for (let i = chunks.length - 1; i >= 0; i -= 1) {
    const part = chunks[i]!;
    if (/^\d{5,6}$/.test(part)) continue;
    const city = part.split(",")[0]?.trim();
    if (city && !isLikelyLocationCode(city)) return city;
  }
  const arrowParts = summary.split(/\s*(?:→|->|–|—| to )\s*/);
  if (arrowParts.length >= 2) {
    const city = arrowParts[0]!.split(",")[0]!.trim();
    if (city && !isLikelyLocationCode(city)) return city;
  }
  if (fromLabel) return fromLabel;
  const fallback = chunks.find((part) => !isLikelyLocationCode(part)) ?? chunks[0] ?? summary.trim();
  return displayCityName(fallback);
}

export function formatCityRouteSummary(
  originSummary: string,
  destinationSummary: string,
  route: RouteDetailsJson,
): string {
  const origin = primaryCityFromLocation(originSummary, route.pickup);
  const destination = primaryCityFromLocation(destinationSummary, route.destination);
  return formatRouteSummary(origin, destination);
}

/** Collapse verbose vendor/shipper route text to `City → City` for tables and lists. */
export function compactRouteFromSummary(summary: string): string {
  const parts = summary.split(/\s*(?:→|->|–|—| to )\s*/);
  if (parts.length < 2) {
    return primaryCityFromLocation(summary);
  }
  const origin = primaryCityFromLocation(parts[0]!.trim());
  const destination = primaryCityFromLocation(parts.slice(1).join(" → ").trim());
  return formatRouteSummary(origin, destination);
}

/** Prefer structured route cities; fall back to compact summary (vendor lists). */
export function formatVendorRouteLabel(
  routeSummary: string,
  pickup?: RequirementLocation,
  destination?: RequirementLocation,
): string {
  if (pickup || destination) {
    return formatCityRouteSummary(
      pickup?.label ?? "",
      destination?.label ?? "",
      {
        pickup: pickup ?? { label: "" },
        destination: destination ?? { label: "" },
      },
    );
  }
  return compactRouteFromSummary(routeSummary);
}

export type LoadRequirementListRow = LoadRequirement & {
  _count?: { bids: number };
};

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

export function toClientListItem(row: LoadRequirementListRow): ClientRequirementListItem {
  const timing = parseTiming(row.timing);
  const route = parseRouteDetails(row.routeDetails);
  return {
    id: row.id,
    status: row.status,
    title: row.title,
    routeSummary: formatRouteSummary(row.originSummary, row.destinationSummary),
    routeCitySummary: formatCityRouteSummary(
      row.originSummary,
      row.destinationSummary,
      route,
    ),
    bidCount: row._count?.bids ?? 0,
    materialDescription: row.materialDescription?.trim() ?? "",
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
    routeSummary: formatCityRouteSummary(
      row.originSummary,
      row.destinationSummary,
      route,
    ),
    pickup: route.pickup,
    destination: route.destination,
    timing,
    materialDescription: row.materialDescription?.trim() ?? "",
    quantity: decimalToNumber(row.quantity),
    quantityUnit: row.quantityUnit,
    vehicleType: row.vehicleType,
    vehicleRequirements: row.vehicleRequirements,
    additionalInstructions: row.additionalInstructions ?? "",
    singleTruck: row.singleTruck,
    publishedAt: row.publishedAt?.toISOString(),
  };
}
