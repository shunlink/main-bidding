import { getTmsIntegrationConfig } from "@/lib/env";

import type {
  AwardHandoffBody,
  AwardHandoffResponse,
  OnboardingApprovedBody,
  OnboardingApprovedResponse,
} from "./tms-schemas";
import {
  awardHandoffResponseSchema,
  onboardingApprovedResponseSchema,
} from "./tms-schemas";

export type TmsHttpError = {
  status: number;
  code?: string;
  message: string;
  retryable: boolean;
};

export type TmsHttpResult<T> =
  | { ok: true; data: T; status: number }
  | { ok: false; error: TmsHttpError };

function integrationHeaders(): HeadersInit {
  const config = getTmsIntegrationConfig();
  if (!config) {
    throw new Error("TMS integration is not configured");
  }
  return {
    Authorization: `Bearer ${config.secret}`,
    "Content-Type": "application/json",
  };
}

function baseUrl(): string {
  const config = getTmsIntegrationConfig();
  if (!config) {
    throw new Error("TMS integration is not configured");
  }
  return config.baseUrl;
}

function classifyRetry(status: number, code?: string): boolean {
  if (status >= 500) return true;
  if (status === 429) return true;
  if (status === 404 && (code === "CLIENT_NOT_LINKED" || code === "VENDOR_NOT_LINKED")) {
    return true;
  }
  return false;
}

async function readErrorBody(
  response: Response,
): Promise<{ message: string; code?: string }> {
  try {
    const body = (await response.json()) as { error?: string; code?: string };
    const message =
      typeof body.error === "string"
        ? body.error
        : `TMS request failed (${response.status})`;
    return { message, code: body.code };
  } catch {
    return { message: `TMS request failed (${response.status})` };
  }
}

export async function postOnboardingApproved(
  body: OnboardingApprovedBody,
): Promise<TmsHttpResult<OnboardingApprovedResponse>> {
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/onboarding-approved`,
    {
      method: "POST",
      headers: integrationHeaders(),
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  const json = (await response.json()) as unknown;
  const parsed = onboardingApprovedResponseSchema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        status: 502,
        message: "Invalid TMS onboarding-approved response",
        retryable: true,
      },
    };
  }
  return { ok: true, data: parsed.data, status: response.status };
}

export async function postAwardHandoff(
  body: AwardHandoffBody,
): Promise<TmsHttpResult<AwardHandoffResponse>> {
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/award-handoff`,
    {
      method: "POST",
      headers: integrationHeaders(),
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  const json = (await response.json()) as unknown;
  const parsed = awardHandoffResponseSchema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        status: 502,
        message: "Invalid TMS award-handoff response",
        retryable: true,
      },
    };
  }
  return { ok: true, data: parsed.data, status: response.status };
}

export async function getVendorTrips(
  biddingCompanyId: string,
  query?: { status?: string; cursor?: string; limit?: number },
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  if (query?.status) params.set("status", query.status);
  if (query?.cursor) params.set("cursor", query.cursor);
  if (query?.limit) params.set("limit", String(query.limit));
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/trips?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getVendorTripDetail(
  tripId: string,
  biddingCompanyId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/trips/${encodeURIComponent(tripId)}?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getVendorTripTracking(
  tripId: string,
  biddingCompanyId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/trips/${encodeURIComponent(tripId)}/tracking?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function postVendorTripAdvance(
  tripId: string,
  biddingCompanyId: string,
  body: { amount: number; remarks?: string; requestedByEmail?: string | null },
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/trips/${encodeURIComponent(tripId)}/advance?${params}`,
    {
      method: "POST",
      headers: integrationHeaders(),
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function postVendorTripPod(
  tripId: string,
  biddingCompanyId: string,
  formData: FormData,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const config = getTmsIntegrationConfig();
  if (!config) {
    throw new Error("TMS integration is not configured");
  }
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/trips/${encodeURIComponent(tripId)}/pod?${params}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${config.secret}` },
      body: formData,
    },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getClientInvoices(
  biddingCompanyId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/client/invoices?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getClientInvoiceDetail(
  biddingCompanyId: string,
  invoiceId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({
    biddingCompanyId,
    invoiceId,
  });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/client/invoices?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getClientInvoicePdf(
  biddingCompanyId: string,
  invoiceId: string,
): Promise<TmsHttpResult<{ pdf: ArrayBuffer; invoiceNumber: string }>> {
  const params = new URLSearchParams({
    biddingCompanyId,
    invoiceId,
    format: "pdf",
  });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/client/invoices?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  const pdf = await response.arrayBuffer();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const fileMatch = disposition.match(/filename="([^"]+)"/);
  const invoiceNumber = fileMatch?.[1]?.replace(/\.pdf$/i, "") ?? invoiceId;
  return { ok: true, data: { pdf, invoiceNumber }, status: response.status };
}

export async function getClientPayments(
  biddingCompanyId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/client/payments?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}

export async function getVendorPaymentsSummary(
  biddingCompanyId: string,
): Promise<TmsHttpResult<unknown>> {
  const params = new URLSearchParams({ biddingCompanyId });
  const response = await fetch(
    `${baseUrl()}/api/integration/bidding/vendor/payments-summary?${params}`,
    { headers: integrationHeaders() },
  );
  if (!response.ok) {
    const { message, code } = await readErrorBody(response);
    return {
      ok: false,
      error: {
        status: response.status,
        code,
        message,
        retryable: classifyRetry(response.status, code),
      },
    };
  }
  return { ok: true, data: await response.json(), status: response.status };
}
