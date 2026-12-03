"use client";

import { withBasePath } from "@/lib/env";

import type {
  ClientRequirementDetail,
  DashboardSummary,
  RequirementsListQuery,
  RequirementsListResult,
  RequirementFormValues,
} from "./types";

type ApiErrorBody = { error?: { message?: string; code?: string } };

async function readJson<T>(response: Response): Promise<T & ApiErrorBody> {
  return (await response.json()) as T & ApiErrorBody;
}

function apiPath(companyId: string, suffix = "") {
  return `/api/client/companies/${companyId}/requirements${suffix}`;
}

export function buildListQueryString(query: RequirementsListQuery): string {
  const params = new URLSearchParams();
  params.set("search", query.search);
  params.set("status", query.status);
  params.set("vehicleType", query.vehicleType);
  if (query.pickupFrom) params.set("pickupFrom", query.pickupFrom);
  if (query.pickupTo) params.set("pickupTo", query.pickupTo);
  params.set("sortBy", query.sortBy);
  params.set("sortDir", query.sortDir);
  params.set("page", String(query.page));
  params.set("pageSize", String(query.pageSize));
  return params.toString();
}

export async function fetchRequirementsList(
  companyId: string,
  query: RequirementsListQuery,
): Promise<
  { ok: true; data: RequirementsListResult } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(`${apiPath(companyId)}?${buildListQueryString(query)}`),
    { credentials: "same-origin" },
  );
  const payload = await readJson<RequirementsListResult>(response);
  if (!response.ok) {
    return { ok: false, message: payload.error?.message ?? "Failed to load list" };
  }
  return { ok: true, data: payload };
}

export async function fetchDashboardSummary(
  companyId: string,
): Promise<
  { ok: true; data: DashboardSummary } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(apiPath(companyId, "/summary")),
    { credentials: "same-origin" },
  );
  const payload = await readJson<DashboardSummary>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load summary",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchRequirementDetail(
  companyId: string,
  requirementId: string,
): Promise<
  { ok: true; data: ClientRequirementDetail } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(apiPath(companyId, `/${requirementId}`)),
    { credentials: "same-origin" },
  );
  const payload = await readJson<ClientRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load requirement",
    };
  }
  return { ok: true, data: payload };
}

export async function createRequirementDraft(
  companyId: string,
  values: RequirementFormValues & { singleTruck?: boolean },
): Promise<
  { ok: true; data: ClientRequirementDetail } | { ok: false; message: string }
> {
  const response = await fetch(withBasePath(apiPath(companyId)), {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(values),
  });
  const payload = await readJson<ClientRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to create draft",
    };
  }
  return { ok: true, data: payload };
}

export async function updateRequirementDraft(
  companyId: string,
  requirementId: string,
  values: Partial<RequirementFormValues> & {
    expectedVersion: number;
    singleTruck?: boolean;
  },
): Promise<
  { ok: true; data: ClientRequirementDetail } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(apiPath(companyId, `/${requirementId}`)),
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(values),
    },
  );
  const payload = await readJson<ClientRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to save changes",
    };
  }
  return { ok: true, data: payload };
}

export async function publishRequirement(
  companyId: string,
  requirementId: string,
  expectedVersion?: number,
): Promise<
  { ok: true; data: ClientRequirementDetail } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(apiPath(companyId, `/${requirementId}/publish`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(
        expectedVersion !== undefined ? { expectedVersion } : {},
      ),
    },
  );
  const payload = await readJson<ClientRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to publish",
    };
  }
  return { ok: true, data: payload };
}

export async function cancelRequirement(
  companyId: string,
  requirementId: string,
  reason?: string,
): Promise<
  { ok: true; data: ClientRequirementDetail } | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(apiPath(companyId, `/${requirementId}/cancel`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(reason ? { reason } : {}),
    },
  );
  const payload = await readJson<ClientRequirementDetail>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to cancel",
    };
  }
  return { ok: true, data: payload };
}
