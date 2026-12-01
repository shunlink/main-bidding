# Phase 6 — TMS handoff & execution (Phase 2)

## Overview

Award and onboarding approval enqueue **outbox events**; a worker calls TMS S2S APIs under `{TMS_INTEGRATION_BASE_URL}/api/integration/bidding/*` with `Authorization: Bearer {BIDDING_TMS_INTEGRATION_SECRET}` (must match TMS).

**Prerequisite for award handoff:** both client and vendor companies must have TMS party ids (`Company.tmsClientId` / `Company.tmsVendorId`) from onboarding sync.

## Environment

| Variable | Description |
|----------|-------------|
| `TMS_INTEGRATION_BASE_URL` | TMS origin, e.g. `http://localhost:3000` (no trailing slash) |
| `BIDDING_TMS_INTEGRATION_SECRET` | S2S secret (32+ chars); distinct from `BIDDING_TMS_ADMIN_SECRET` |
| `BIDDING_PUBLIC_ORIGIN` | Optional absolute URL for KYC `downloadUrl` in onboarding payload (defaults from `AUTH_URL`) |
| `BIDDING_OUTBOX_PROCESSOR_SECRET` | Optional Bearer for outbox HTTP endpoints (defaults to admin secret) |
| `OUTBOX_MAX_RETRIES` | Max retryable failures before `FAILED` (default 25) |
| `OUTBOX_POLL_INTERVAL_MS` | Background worker interval (default 45000) |
| `OUTBOX_PROCESSING_LEASE_MS` | Reclaim stuck `PROCESSING` rows (default 600000) |

## Outbox event types

| `eventType` | Trigger | TMS endpoint |
|-------------|---------|--------------|
| `TMS_ONBOARDING_APPROVED_REQUESTED` | TMS admin approves onboarding | `POST .../onboarding-approved` |
| `TMS_INDENT_HANDOFF_REQUESTED` | Client awards bid | `POST .../award-handoff` |

Award payload is **rebuilt in the processor** from DB (requirement, offer, companies) so retries stay correct.

## Automatic processing

When TMS env vars are set, **client award** and **onboarding approval** also flush the outbox inline (bounded rounds). Production should still run a **background worker** so events drain if TMS is down or the HTTP request ends early. The award API response includes `handoffStatus`, `tmsIndentRef`, and `handoffError` when applicable.

## Running the worker

**Background (recommended for VPS Docker)**

```bash
cd bidding
npm run outbox:worker
# or: docker compose -f docker-compose.prod.yml up -d bidding-outbox-worker
```

**One-shot CLI**

```bash
npm run outbox:process
```

**HTTP** (cron-friendly)

```http
POST /bidding/api/internal/outbox/process
Authorization: Bearer {BIDDING_OUTBOX_PROCESSOR_SECRET or BIDDING_TMS_ADMIN_SECRET}
```

**Monitoring**

```http
GET /bidding/api/internal/outbox/status
Authorization: Bearer {same secret as process}
```

Returns `503` when any outbox event is `FAILED`. See [outbox operations](./outbox-operations.md).

Processing uses `FOR UPDATE SKIP LOCKED`, `PROCESSING`, and `processingStartedAt` lease reclaim to avoid double delivery and recover crashed workers.

### Replay onboarding sync

For companies approved before TMS was configured:

```bash
npx tsx scripts/replay-onboarding-tms-sync.ts
npm run outbox:process
```

## Vendor execution BFF

Browser calls bidding only (session auth). Bidding proxies to TMS with the integration secret:

- `GET /api/vendor/companies/:companyId/tms/trips`
- `GET /api/vendor/companies/:companyId/tms/trips/:tripId`
- `POST /api/vendor/companies/:companyId/tms/trips/:tripId/pod` (multipart)
- `GET /api/vendor/companies/:companyId/tms/payments-summary`

Returns `503` / `VENDOR_NOT_TMS_SYNCED` when `tmsVendorId` is missing.

UI: **Assigned trips**, trip detail + POD, **Payments** under `/vendor/trips` and `/vendor/payments`.

## KYC documents for TMS

Onboarding sync sends `downloadUrl` pointing at:

`GET /bidding/api/internal/integration/documents/:documentId`

Authenticated with the same `BIDDING_TMS_INTEGRATION_SECRET`.

## Manual E2E checklist

1. Set `TMS_INTEGRATION_BASE_URL` and `BIDDING_TMS_INTEGRATION_SECRET` on **both** TMS and Bidding.
2. Register client + vendor, submit onboarding, approve via TMS admin proxy.
3. `npm run outbox:process` → TMS has Client/Vendor with `biddingCompanyId`.
4. Publish load, negotiate, accept, award.
5. `npm run outbox:process` → TMS indent `source=BIDDING`, `PLACEMENT_PENDING`.
6. Vendor opens **Assigned trips**, uploads POD via BFF.

## Idempotency

- `TripLink.idempotencyKey`: `tms-handoff:{requirementId}:{bidId}`
- Onboarding: `onboarding:{applicationId}`

TMS docs: TMS repo `docs/bidding-integration.md`.
