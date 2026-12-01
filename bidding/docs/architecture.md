# ShunLink Bidding Platform — Architecture (Phase 1–2)

## Context

The bidding marketplace is a **standalone Next.js service** in `bidding/`, deployed separately from the existing SHUN LINK website and TMS (`/` repo root). It will be exposed at `https://shunlink.in/bidding` via reverse proxy.

The parent repository (D1/Drizzle broker OS, `/ops`, `/tms`) is **not modified** by this service and must never share a Prisma datasource with TMS.

## High-level diagram

```mermaid
flowchart LR
  subgraph PublicEdge["Public edge"]
    RP["Reverse proxy\nshunlink.in/bidding"]
  end

  subgraph BiddingApp["Bidding service (this project)"]
    UI["Next.js App Router UI"]
    API["Route handlers / server actions"]
    AUTH["Auth.js sessions"]
    DOM["Domain services\n(pricing, authz, audit)"]
    INT["TMS integration adapter"]
    OUT["Outbox + TripLink"]
  end

  subgraph Data["Bidding data plane"]
    PG[("PostgreSQL\nshunlink_bidding")]
  end

  subgraph TMS["Existing TMS (authoritative ops)"]
    TMSAPI["Authenticated server APIs"]
    TMSDB[("TMS database")]
  end

  RP --> UI
  RP --> API
  UI --> API
  API --> AUTH
  API --> DOM
  DOM --> PG
  INT --> TMSAPI
  OUT --> INT
  TMSAPI --> TMSDB
```

## Routing and base path

| Setting | Purpose |
|--------|---------|
| `NEXT_PUBLIC_BASE_PATH` | Public path prefix (`/bidding` in production) |
| `next.config.ts` `basePath` | Keeps pages, `_next` assets, and API routes under the prefix |
| `AUTH_URL` | Must include the base path in production (`https://shunlink.in/bidding/api/auth`) |

Use **relative app paths** in `Link`/`redirect` (`/login`); Next.js applies `basePath` automatically. Use `withBasePath()` when Auth.js or external systems need an explicit prefixed path.

### Reverse-proxy snippet (test / prod)

Do **not** use bare `location /bidding` — it also matches TMS `/bidding-management` and 404s the admin desk.

```nginx
location = /bidding {
  proxy_pass http://127.0.0.1:3003;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
location /bidding/ {
  proxy_pass http://127.0.0.1:3003;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

Run bidding with `NEXT_PUBLIC_BASE_PATH=/bidding` (test host port often `3003`).

## Layering

| Layer | Location | Responsibility |
|-------|----------|----------------|
| UI | `app/`, `src/components/` | Accessible presentation only |
| HTTP | `app/api/` | Validation, auth checks, orchestration |
| Domain | `src/lib/pricing`, future services | Business rules |
| Persistence | `src/lib/db.ts`, Prisma | Bidding DB only |
| Integration | `src/lib/integration/tms-adapter.ts` | TMS handoff; no direct TMS DB |

## Data ownership

**Owned by bidding DB**

- Platform users, memberships, onboarding, KYC metadata + private `storageKey`
- Vendor vehicles/drivers submitted for bidding
- Load requirements, immutable pricing snapshots, bids/offers/acceptance
- Pricing policy versions, audit events, outbox events, trip link handoff state

**Owned by TMS (external)**

- Operational indents/trips, assignments, POD, invoices/payables

## Domain invariants

### Enforced in PostgreSQL (Phase 1)

- One membership row per `(userId, companyId, kind)` (`PlatformMembership`)
- One vendor bid per `(loadRequirementId, vendorCompanyId)` (`Bid`)
- Immutable offer sequence per bid (`BidOffer` unique `(bidId, sequenceNumber)`)
- One pricing snapshot per published requirement (`RequirementPricingSnapshot.loadRequirementId` unique)
- One acceptance per bid (`BidAcceptance.bidId` unique)
- Idempotent TMS handoff attempts (`TripLink.idempotencyKey` unique)
- Monetary fields as `NUMERIC` / Prisma `Decimal`

### Application-level (documented, Phase 2+ enforcement)

- **Single award winner** per single-truck requirement — not a simple unique index because only one bid may reach `ACCEPTED` across vendors; enforce in transaction when accepting.
- **Immutable `BidOffer` rows** — no updates/deletes; enforce in repository APIs.
- **Pricing policy lock** — on publish, set `pricingPolicyVersionId` and insert `RequirementPricingSnapshot`; reject updates to snapshot/markup afterward.
- **Vendor budget hidden** — visibility rules in query layer, not DB.
- **No TMS access from bidding registration** — separate credentials; memberships use `PlatformRole`, not TMS roles.
- **Dual client/vendor membership** — allowed only when two active rows exist with different `MembershipKind`; business approval workflow required.
- **KYC download** — must go through authorized routes using `storageKey`, never expose public URLs.

## Pricing

- Mode: percentage markup on vendor freight (`client = vendor × (1 + rate)`).
- Currency: INR, **2 decimal places**, `ROUND_HALF_UP` at money boundaries.
- Markup rates stored to **6 decimal places**.
- Client-submitted amounts are validated with `assertOfferMatchesPolicy`; never trust browser calculations.

## Security (Phase 1–2 boundaries)

- Auth.js credentials provider with bcrypt password hashes (`User.passwordHash`).
- JWT sessions (12h); server-side membership checks via `requireCompanyAccess`.
- Registration, OTP verification, and password reset with hashed OTPs (`VerificationChallenge`), rate limits, and generic responses where required.
- Onboarding approval via `POST /api/internal/tms-admin/...` using `BIDDING_TMS_ADMIN_SECRET` plus `X-TMS-Actor-Email` / `X-TMS-Actor-Role` (validated on the TMS proxy before forwarding).
- Operational actions (publish loads, submit bids) require `requireApprovedOnboarding` — registration alone is insufficient.
- Rate limiting for login attempts (`src/lib/security/rate-limit.ts`) — in-process placeholder.
- Audit trail via `AuditEvent` helper (registration, uploads, submissions, TMS decisions).
- Safe API errors via `toSafeClientMessage`.
- KYC access guard in `assertKycDocumentAccess`; files stored via `storageKey` + local/S3 adapter.
- TMS indent handoff adapter requires separate bearer credentials (not configured).

## Reverse auction lifecycle (house vendor)

1. Client publishes a load with **required client budget**.
2. TMS/admin **starts auction** — requirement becomes `AUCTION_LIVE`; opening bid is placed automatically at client budget × (1 − margin rate), default **5%**, unless `BIDDING_AUTO_OPENING_BID=false`.
3. **House vendor** (`BIDDING_HOUSE_VENDOR_COMPANY_ID`) acts as the opening bidder; server sets `vendorsUnlockedAt` when that bid is placed (auto or manual).
4. All approved vendors can bid once unlocked; vendor UI shows **L1 lowest amount** and **their Ln** only (no competitor names).

## Assumptions

- Bidding uses its **own PostgreSQL database** (`shunlink_bidding`), possibly on the same server as CMS/TMS but never the same schema/datasource as TMS.
- Phase 1 seeds a demo operator account for local testing only.
- Tax/GST/TDS rules are intentionally out of scope.
