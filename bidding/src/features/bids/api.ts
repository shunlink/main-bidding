"use client";

import { withBasePath } from "@/lib/env";

import type {
  AwardResult,
  ClientBidListItem,
  ClientBidNegotiationView,
  VendorBidNegotiationView,
} from "./types";

type ApiErrorBody = { error?: { message?: string; code?: string } };

async function readJson<T>(response: Response): Promise<T & ApiErrorBody> {
  return (await response.json()) as T & ApiErrorBody;
}

function clientPath(companyId: string, suffix = "") {
  return `/api/client/companies/${companyId}${suffix}`;
}

function vendorPath(companyId: string, suffix = "") {
  return `/api/vendor/companies/${companyId}${suffix}`;
}

export async function fetchClientBidsForRequirement(
  companyId: string,
  requirementId: string,
  query: { page?: number; pageSize?: number; status?: string } = {},
): Promise<
  | {
      ok: true;
      data: {
        items: ClientBidListItem[];
        total: number;
        page: number;
        pageSize: number;
      };
    }
  | { ok: false; message: string }
> {
  const params = new URLSearchParams();
  params.set("page", String(query.page ?? 1));
  params.set("pageSize", String(query.pageSize ?? 20));
  if (query.status) params.set("status", query.status);

  const response = await fetch(
    withBasePath(
      `${clientPath(companyId, `/requirements/${requirementId}/bids`)}?${params}`,
    ),
    { credentials: "same-origin" },
  );
  const payload = await readJson<{
    items: ClientBidListItem[];
    total: number;
    page: number;
    pageSize: number;
  }>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load bids",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchClientBidNegotiation(
  companyId: string,
  bidId: string,
): Promise<
  | { ok: true; data: ClientBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(clientPath(companyId, `/bids/${bidId}`)),
    { credentials: "same-origin" },
  );
  const payload = await readJson<ClientBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load negotiation",
    };
  }
  return { ok: true, data: payload };
}

export async function rejectClientBid(
  companyId: string,
  bidId: string,
): Promise<
  | { ok: true; data: ClientBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(clientPath(companyId, `/bids/${bidId}/reject`)),
    { method: "POST", credentials: "same-origin" },
  );
  const payload = await readJson<ClientBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to reject bid",
    };
  }
  return { ok: true, data: payload };
}

export async function counterClientBid(
  companyId: string,
  bidId: string,
  body: {
    clientPriceInr: string;
    expectedLatestOfferId: string;
    idempotencyKey?: string;
  },
): Promise<
  | { ok: true; data: ClientBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(clientPath(companyId, `/bids/${bidId}/counter`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    },
  );
  const payload = await readJson<ClientBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to submit counteroffer",
    };
  }
  return { ok: true, data: payload };
}

export async function acceptClientOffer(
  companyId: string,
  bidId: string,
  offerId: string,
): Promise<
  | { ok: true; data: ClientBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(clientPath(companyId, `/bids/${bidId}/accept`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ offerId }),
    },
  );
  const payload = await readJson<ClientBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to accept offer",
    };
  }
  return { ok: true, data: payload };
}

export async function awardRequirement(
  companyId: string,
  requirementId: string,
  body: { bidId: string; idempotencyKey?: string },
): Promise<
  | { ok: true; data: AwardResult }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(
      clientPath(companyId, `/requirements/${requirementId}/award`),
    ),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    },
  );
  const payload = await readJson<AwardResult>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to award requirement",
    };
  }
  return { ok: true, data: payload };
}

export async function fetchVendorBidForRequirement(
  companyId: string,
  requirementId: string,
): Promise<
  | { ok: true; data: VendorBidNegotiationView | null }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(
      vendorPath(companyId, `/requirements/${requirementId}/bid`),
    ),
    { credentials: "same-origin" },
  );
  const payload = await readJson<VendorBidNegotiationView | null>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to load your bid",
    };
  }
  return { ok: true, data: payload };
}

export type VendorAuctionBidResult = {
  bidId: string;
  auctionId: string;
  vendorCompanyId: string;
  bidAmount: string;
  currentLowestPrice: string;
  auctionVersion: number;
};

export async function submitVendorAuctionBid(
  companyId: string,
  auctionId: string,
  bidAmount: number,
): Promise<
  | { ok: true; data: VendorAuctionBidResult }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(`/api/vendor/auctions/${encodeURIComponent(auctionId)}/bid`),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ vendorCompanyId: companyId, bidAmount }),
    },
  );
  const payload = await readJson<VendorAuctionBidResult>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to submit auction bid",
    };
  }
  return { ok: true, data: payload };
}

export async function submitVendorBid(
  companyId: string,
  requirementId: string,
  body: { vendorPriceInr: string; idempotencyKey?: string },
): Promise<
  | { ok: true; data: VendorBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(
      vendorPath(companyId, `/requirements/${requirementId}/bids`),
    ),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    },
  );
  const payload = await readJson<VendorBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to submit bid",
    };
  }
  return { ok: true, data: payload };
}

export async function withdrawVendorBid(
  companyId: string,
  bidId: string,
): Promise<
  | { ok: true; data: VendorBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(vendorPath(companyId, `/bids/${bidId}/withdraw`)),
    { method: "POST", credentials: "same-origin" },
  );
  const payload = await readJson<VendorBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to withdraw bid",
    };
  }
  return { ok: true, data: payload };
}

export async function counterVendorBid(
  companyId: string,
  bidId: string,
  body: {
    vendorPriceInr: string;
    expectedLatestOfferId: string;
    idempotencyKey?: string;
  },
): Promise<
  | { ok: true; data: VendorBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(vendorPath(companyId, `/bids/${bidId}/counter`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    },
  );
  const payload = await readJson<VendorBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to submit counteroffer",
    };
  }
  return { ok: true, data: payload };
}

export async function acceptVendorOffer(
  companyId: string,
  bidId: string,
  offerId: string,
): Promise<
  | { ok: true; data: VendorBidNegotiationView }
  | { ok: false; message: string }
> {
  const response = await fetch(
    withBasePath(vendorPath(companyId, `/bids/${bidId}/accept`)),
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ offerId }),
    },
  );
  const payload = await readJson<VendorBidNegotiationView>(response);
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Failed to accept offer",
    };
  }
  return { ok: true, data: payload };
}
