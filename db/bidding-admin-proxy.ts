/**
 * Server-side proxy from TMS Admin UI to the isolated bidding service.
 * Validates TMS employee register entries before forwarding signed actor identity.
 */

import { createHmac } from "node:crypto";

import { getTmsEnterpriseState } from "./tms-enterprise";

function signTmsActorAttestation(
  actor: { tmsUserId: string; email: string; role: string },
  secret: string,
  timestampMs: number,
): string {
  const payload = `${timestampMs}|${actor.tmsUserId}|${actor.email}|${actor.role}`;
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

const BIDDING_BASE_PATH = "/bidding";

/**
 * Origin for server-side calls to the bidding Next app (includes basePath once).
 * Examples:
 * - BIDDING_SERVICE_URL=http://localhost:3002 → http://localhost:3002/bidding
 * - BIDDING_SERVICE_URL=http://localhost:3001/bidding → unchanged (no double /bidding)
 */
export function resolveBiddingServiceBaseUrl(): string {
  const raw = (
    process.env.BIDDING_SERVICE_URL ??
    process.env.BIDDING_DEV_URL ??
    "http://127.0.0.1:3002"
  ).replace(/\/$/, "");

  if (raw.endsWith(BIDDING_BASE_PATH)) {
    return raw;
  }
  return `${raw}${BIDDING_BASE_PATH}`;
}

function biddingBaseUrl(): string {
  return resolveBiddingServiceBaseUrl();
}

/** API paths are app-relative (/api/...), never prefixed with /bidding. */
function assertBiddingApiPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized.startsWith(`${BIDDING_BASE_PATH}/`)) {
    throw new Error(
      `Bidding API path must not include "${BIDDING_BASE_PATH}" (got ${normalized})`,
    );
  }
  if (!normalized.startsWith("/api/")) {
    throw new Error(`Bidding API path must start with /api/ (got ${normalized})`);
  }
  return normalized;
}

function biddingAdminSecret(): string {
  const secret =
    process.env.BIDDING_TMS_INTEGRATION_SECRET ??
    process.env.BIDDING_TMS_ADMIN_SECRET;
  if (!secret) {
    throw new Error(
      "BIDDING_TMS_INTEGRATION_SECRET or BIDDING_TMS_ADMIN_SECRET is not configured",
    );
  }
  return secret;
}

function biddingAdminHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${biddingAdminSecret()}`,
    "Content-Type": "application/json",
  };
}

function adminSecret(): string {
  const secret = process.env.BIDDING_TMS_ADMIN_SECRET;
  if (!secret) {
    throw new Error("BIDDING_TMS_ADMIN_SECRET is not configured");
  }
  return secret;
}

export async function assertTmsBiddingReviewer(actorEmail: string) {
  const email = actorEmail.trim().toLowerCase();
  const state = await getTmsEnterpriseState();
  const user = state.users.find(
    (row) => String(row.email).toLowerCase() === email,
  );
  if (!user || user.status !== "Active") {
    throw new Error("Unknown or inactive TMS user");
  }
  const role = String(user.role);
  const allowed = ["Administrator", "Operations Manager", "Finance Manager"];
  if (!allowed.includes(role)) {
    throw new Error("Insufficient TMS role for bidding approval");
  }
  return { email, role, tmsUserId: String(user.id) };
}

function tmsAdminHeaders(actor: {
  email: string;
  role: string;
  tmsUserId: string;
}) {
  const secret = adminSecret();
  const timestampMs = Date.now();
  const signature = signTmsActorAttestation(actor, secret, timestampMs);
  return {
    Authorization: `Bearer ${secret}`,
    "X-TMS-Actor-Id": actor.tmsUserId,
    "X-TMS-Actor-Email": actor.email,
    "X-TMS-Actor-Role": actor.role,
    "X-TMS-Actor-Timestamp": String(timestampMs),
    "X-TMS-Actor-Signature": signature,
  };
}

async function biddingFetch(path: string, init: RequestInit) {
  const apiPath = assertBiddingApiPath(path);
  const response = await fetch(`${biddingBaseUrl()}${apiPath}`, init);
  const text = await response.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!response.ok) {
    const message =
      typeof json === "object" &&
      json &&
      "error" in json &&
      typeof (json as { error?: { message?: string } }).error?.message ===
        "string"
        ? (json as { error: { message: string } }).error.message
        : "Bidding service request failed";
    throw new Error(message);
  }
  return json;
}

export async function listBiddingApplications(actorEmail: string) {
  const actor = await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch("/api/internal/tms-admin/applications", {
    headers: tmsAdminHeaders(actor),
  });
}

export async function getBiddingApplication(actorEmail: string, id: string) {
  const actor = await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(`/api/internal/tms-admin/applications/${id}`, {
    headers: tmsAdminHeaders(actor),
  });
}

export async function listActiveBiddingRequirements(actorEmail: string) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch("/api/admin/requirements/active", {
    headers: biddingAdminHeaders(),
  });
}

export async function getBiddingRequirement(
  actorEmail: string,
  requirementId: string,
) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(
    `/api/admin/requirements/${encodeURIComponent(requirementId)}`,
    { headers: biddingAdminHeaders() },
  );
}

export async function startBiddingAuction(actorEmail: string, requirementId: string) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(`/api/admin/requirements/${encodeURIComponent(requirementId)}/auction`, {
    method: "POST",
    headers: biddingAdminHeaders(),
  });
}

export async function getBiddingAuctionBids(actorEmail: string, auctionId: string) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(`/api/admin/auctions/${encodeURIComponent(auctionId)}/bids`, {
    headers: biddingAdminHeaders(),
  });
}

export async function closeBiddingAuction(actorEmail: string, auctionId: string) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(`/api/admin/auctions/${encodeURIComponent(auctionId)}/close`, {
    method: "POST",
    headers: biddingAdminHeaders(),
  });
}

export async function getBiddingCurationCandidates(
  actorEmail: string,
  auctionId: string,
  query?: { q?: string; sort?: string },
) {
  await assertTmsBiddingReviewer(actorEmail);
  const params = new URLSearchParams();
  if (query?.q) params.set("q", query.q);
  if (query?.sort) params.set("sort", query.sort);
  const suffix = params.toString() ? `?${params.toString()}` : "";
  return biddingFetch(
    `/api/admin/auctions/${encodeURIComponent(auctionId)}/curation-candidates${suffix}`,
    { headers: biddingAdminHeaders() },
  );
}

export async function curateBiddingAuction(
  actorEmail: string,
  auctionId: string,
  quotes: Array<{
    vendorCompanyId: string;
    vendorPrice: number;
    clientPrice: number;
  }>,
) {
  await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(`/api/admin/auctions/${encodeURIComponent(auctionId)}/curate`, {
    method: "POST",
    headers: biddingAdminHeaders(),
    body: JSON.stringify(quotes),
  });
}

export async function decideBiddingApplication(
  actorEmail: string,
  input: {
    id: string;
    decision: "APPROVED" | "REJECTED" | "ADDITIONAL_INFO_REQUESTED";
    reason?: string;
    expectedStatus: string;
  },
) {
  const actor = await assertTmsBiddingReviewer(actorEmail);
  return biddingFetch(
    `/api/internal/tms-admin/applications/${input.id}/decision`,
    {
      method: "POST",
      headers: {
        ...tmsAdminHeaders(actor),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        decision: input.decision,
        reason: input.reason,
        expectedStatus: input.expectedStatus,
      }),
    },
  );
}
