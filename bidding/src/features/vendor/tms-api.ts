"use client";

import { withBasePath } from "@/lib/env";

import type { VendorTmsPaymentsSummary, VendorTmsTripsResponse } from "./tms-types";

type ApiErrorBody = { error?: { message?: string; code?: string } };

async function readJson<T>(response: Response): Promise<T & ApiErrorBody> {
  return (await response.json()) as T & ApiErrorBody;
}

function tmsPath(companyId: string, suffix: string) {
  return `/api/vendor/companies/${companyId}/tms${suffix}`;
}

export async function fetchVendorTmsTrips(
  companyId: string,
  query?: { cursor?: string; status?: string },
): Promise<
  { ok: true; data: VendorTmsTripsResponse } | { ok: false; message: string }
> {
  const params = new URLSearchParams();
  if (query?.cursor) params.set("cursor", query.cursor);
  if (query?.status) params.set("status", query.status);
  const qs = params.toString();
  const response = await fetch(
    withBasePath(tmsPath(companyId, `/trips${qs ? `?${qs}` : ""}`)),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorTmsTripsResponse>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load assigned trips",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorTmsTripDetail(
  companyId: string,
  tripId: string,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; message: string }> {
  const response = await fetch(
    withBasePath(tmsPath(companyId, `/trips/${tripId}`)),
    { credentials: "same-origin" },
  );
  const payload = await readJson<Record<string, unknown>>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load trip",
    };
  }
  return { ok: true, data: payload };
}

export async function uploadVendorTmsPod(
  companyId: string,
  tripId: string,
  formData: FormData,
): Promise<{ ok: true; data: unknown } | { ok: false; message: string }> {
  const response = await fetch(
    withBasePath(tmsPath(companyId, `/trips/${tripId}/pod`)),
    {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    },
  );
  const payload = await readJson<unknown>(response);
  if (!response.ok) {
    const err = payload as ApiErrorBody;
    return {
      ok: false,
      message: err.error?.message ?? "POD upload failed",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorTmsPaymentsSummary(
  companyId: string,
): Promise<
  { ok: true; data: VendorTmsPaymentsSummary } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(tmsPath(companyId, "/payments-summary")),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorTmsPaymentsSummary>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load payments",
    };
  }
  return { ok: true, data: payload };
}
