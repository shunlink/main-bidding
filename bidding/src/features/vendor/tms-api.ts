"use client";

import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { withBasePath } from "@/lib/env";

import type { VendorTmsPaymentsSummary, VendorTmsTripsResponse } from "./tms-types";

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
  const payload = await parseJsonBody<VendorTmsTripsResponse>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: messageFromApiBody(payload, "Failed to load assigned trips", response.status),
    };
  }
  if (!payload) {
    return { ok: false, message: "Invalid response from trips service." };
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
  const payload = await parseJsonBody<Record<string, unknown>>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: messageFromApiBody(payload, "Failed to load trip", response.status),
    };
  }
  if (!payload) {
    return { ok: false, message: "Invalid response from trip detail." };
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
  const payload = await parseJsonBody<unknown>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: messageFromApiBody(payload, "POD upload failed", response.status),
    };
  }
  return { ok: true, data: payload ?? {} };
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
  const payload = await parseJsonBody<VendorTmsPaymentsSummary>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: messageFromApiBody(payload, "Failed to load payments", response.status),
    };
  }
  if (!payload) {
    return { ok: false, message: "Invalid response from payments summary." };
  }
  return { ok: true, data: payload };
}