# Outbox worker operations

## Background processing (production)

Run a dedicated outbox worker alongside the web app so handoffs complete when TMS is slow or the award request times out.

**Docker Compose (VPS):**

```bash
cd bidding
docker compose -f docker-compose.prod.yml --env-file .env up -d
```

Services: `bidding-web`, `bidding-outbox-worker`, `postgres`.

**Local / VM without Compose:**

```bash
npm run outbox:worker
```

**Cron alternative** (every 1–2 minutes, localhost only behind proxy):

```http
POST /bidding/api/internal/outbox/process
Authorization: Bearer {BIDDING_OUTBOX_PROCESSOR_SECRET or BIDDING_TMS_ADMIN_SECRET}
```

Do not expose this route publicly without IP restriction and a strong Bearer secret.

## Monitoring

```http
GET /bidding/api/internal/outbox/status
Authorization: Bearer {processor secret}
```

Returns queue counts and `503` when any `FAILED` events exist. Alert when:

- `outbox.failed > 0`
- `outbox.pending > 0` and `oldestPendingCreatedAt` is older than your SLA (e.g. 15 minutes)
- `outbox.maxRetryCountAmongPending` approaches `OUTBOX_MAX_RETRIES`

`npm run outbox:process` exits with code `1` when the batch reports errors.

## Environment

| Variable | Default | Purpose |
|----------|---------|---------|
| `OUTBOX_MAX_RETRIES` | 25 | Retryable failures → `FAILED` after this count |
| `OUTBOX_POLL_INTERVAL_MS` | 45000 | Worker sleep between batches |
| `OUTBOX_PROCESSING_LEASE_MS` | 600000 | Reclaim stuck `PROCESSING` events |
| `BIDDING_OUTBOX_PROCESSOR_SECRET` | (falls back to admin secret) | Auth for process/status HTTP endpoints |

## Stale `PROCESSING` recovery

Events claimed with `FOR UPDATE SKIP LOCKED` set `processingStartedAt`. If a worker dies mid-batch, reclaim moves expired leases back to `PENDING` with a note in `lastError`.

## One-time data repair: awarded requirement shown as PUBLISHED

If `db:seed` ran after an award, `seed-demo-published-requirement` (or any row) may have `status = PUBLISHED` while `awardedBidId` is still set. Repair without touching TripLink or outbox history:

```sql
-- Demo requirement first
UPDATE "LoadRequirement"
SET status = 'AWARDED'
WHERE id = 'seed-demo-published-requirement'
  AND "awardedBidId" IS NOT NULL
  AND status <> 'AWARDED';

-- All inconsistent rows
UPDATE "LoadRequirement"
SET status = 'AWARDED'
WHERE "awardedBidId" IS NOT NULL
  AND status NOT IN ('AWARDED', 'CLOSED');
```

Re-run seed after the seed guard fix ships; it will no longer demote awarded demo loads.

## TMS indent verification (read-only)

Do **not** replay completed outbox events or re-POST `award-handoff`.

### 1. Bidding database

```sql
SELECT tl."loadRequirementId", tl."bidId", tl."idempotencyKey",
       tl."tmsIndentId", tl."tmsIndentNumber", tl."handoffStatus",
       oe.id AS outbox_id, oe.status, oe."retryCount"
FROM "TripLink" tl
LEFT JOIN "OutboxEvent" oe ON oe."eventType" = 'TMS_INDENT_HANDOFF_REQUESTED'
  AND oe."aggregateId" = tl."loadRequirementId"
WHERE tl."handoffStatus" = 'SUCCEEDED';
```

CLI checklist (no TMS HTTP):

```bash
npx tsx scripts/verify-tms-indents.ts
```

### 2. Discover TMS storage

In the TMS deployment, locate `POST /api/integration/bidding/award-handoff` and inspect which table stores `indentId` and whether `idempotencyKey` / `loadRequirementId` / `source=BIDDING` are persisted. Bidding mirrors the contract in `src/lib/integration/tms-schemas.ts`.

### 3. Confirm indents exist

Choose after discovery:

1. **TMS read-only SQL** — `WHERE id IN (...)` or by external idempotency key.
2. **TMS admin UI** — search by `tmsIndentNumber` from `TripLink`.
3. **Vendor BFF** — `GET /api/vendor/companies/:companyId/tms/trips` (indirect; winning vendor’s `companyId`).

Validate: parties match bidding client/vendor TMS ids; placement state matches integration contract; idempotency key matches `TripLink.idempotencyKey` when TMS stores it.
