"use client";

import { withBasePath } from "@/lib/env";

import type {
  VendorDashboardSummary,
  VendorDiscoveryListQuery,
  VendorDiscoveryListResult,
  VendorDriver,
  VendorMyBidsListResult,
  VendorRequirementDetail,
  VendorVehicle,
} from "./types";

type ApiErrorBody = { error?: { message?: string; code?: string } };

async function readJson<T>(response: Response): Promise<T & ApiErrorBody> {
  return (await response.json()) as T & ApiErrorBody;
}

function vendorPath(companyId: string, suffix = "") {
  return `/api/vendor/companies/${companyId}${suffix}`;
}

export function buildDiscoveryQueryString(
  query: VendorDiscoveryListQuery,
): string {
  const params = new URLSearchParams();
  params.set("search", query.search);
  params.set("vehicleType", query.vehicleType);
  params.set("matchMyFleet", String(query.matchMyFleet));
  params.set("sortBy", query.sortBy);
  params.set("sortDir", query.sortDir);
  params.set("page", String(query.page));
  params.set("pageSize", String(query.pageSize));
  return params.toString();
}

export async function fetchVendorSummary(
  companyId: string,
): Promise<
  { ok: true; data: VendorDashboardSummary } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath(vendorPath(companyId, "/summary")), {
    credentials: "same-origin",
  });
  const payload = await readJson<VendorDashboardSummary>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load summary",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorVehicles(
  companyId: string,
): Promise<
  { ok: true; data: VendorVehicle[] } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath(vendorPath(companyId, "/vehicles")), {
    credentials: "same-origin",
  });
  const payload = await readJson<{ items: VendorVehicle[] }>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load vehicles",
    };
  }
  return { ok: true, data: payload.items ?? [] };
}

export async function createVendorVehicle(
  companyId: string,
  body: {
    registration: string;
    vehicleType?: string;
    isActive?: boolean;
  },
): Promise<
  { ok: true; data: VendorVehicle } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath(vendorPath(companyId, "/vehicles")), {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const payload = await readJson<VendorVehicle>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to add vehicle",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorDrivers(
  companyId: string,
): Promise<
  { ok: true; data: VendorDriver[] } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath(vendorPath(companyId, "/drivers")), {
    credentials: "same-origin",
  });
  const payload = await readJson<{ items: VendorDriver[] }>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load drivers",
    };
  }
  return { ok: true, data: payload.items ?? [] };
}

export async function createVendorDriver(
  companyId: string,
  body: {
    fullName: string;
    phone?: string;
    licenseNo?: string;
    isActive?: boolean;
  },
): Promise<{ ok: true; data: VendorDriver } | { ok: false; message: string }> {
  const response = await fetch(withBasePath(vendorPath(companyId, "/drivers")), {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const payload = await readJson<VendorDriver>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to add driver",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorRequirements(
  companyId: string,
  query: VendorDiscoveryListQuery,
): Promise<
  | { ok: true; data: VendorDiscoveryListResult }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(
      `${vendorPath(companyId, "/requirements")}?${buildDiscoveryQueryString(query)}`,
    ),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorDiscoveryListResult>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load requirements",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorMyBids(
  companyId: string,
  query: { page?: number; pageSize?: number; status?: "ALL" | "ACTIVE" | "AGREED" | "CLOSED" } = {},
): Promise<
  { ok: true; data: VendorMyBidsListResult } | { ok: false; message: string }
> {
  const params = new URLSearchParams();
  params.set("page", String(query.page ?? 1));
  params.set("pageSize", String(query.pageSize ?? 20));
  if (query.status && query.status !== "ALL") params.set("status", query.status);

  const response = await fetch(
    withBasePath(`${vendorPath(companyId, "/bids")}?${params}`),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorMyBidsListResult>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load your bids",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorRequirementDetail(
  companyId: string,
  requirementId: string,
): Promise<
  | { ok: true; data: VendorRequirementDetail }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(
      vendorPath(companyId, `/requirements/${requirementId}`),
    ),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load requirement",
    };
  }
  return { ok: true, data: payload };
}

export type EmptyVehiclePostingInput = {
  vendorCompanyId: string;
  currentLocation: string;
  preferredDestination?: string;
  vehicleType: string;
  availableDate: string;
};

export type PublicEmptyVehicle = {
  id: string;
  currentLocation: string;
  preferredDestination: string | null;
  vehicleType: string;
  availableDate: string;
  createdAt: string;
  vendorDisplayName: string;
  vendorCity: string | null;
  vendorState: string | null;
};

export async function submitEmptyVehiclePosting(
  input: EmptyVehiclePostingInput,
): Promise<
  { ok: true; data: PublicEmptyVehicle } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath("/api/vendor/empty-vehicles"), {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await readJson<PublicEmptyVehicle>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to publish vehicle",
    };
  }
  return { ok: true, data: payload };
}
