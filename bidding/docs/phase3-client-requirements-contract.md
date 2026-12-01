# Phase 3 — Client load requirement data contract

Status: **implemented** (Phase 3 — migration `20261010160000_phase3_client_requirements`).

## Domain model (proposed persistence)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | `cuid` | auto | Primary key |
| `clientCompanyId` | `string` | yes | FK `Company`; CLIENT membership |
| `status` | `LoadRequirementStatus` | yes | Default `DRAFT` |
| `title` | `string` | yes | 5–120 chars |
| `originSummary` | `string` | yes | Formatted pickup label (+ optional city/state/pin) |
| `destinationSummary` | `string` | yes | Formatted destination label |
| `routeDetails` | `Json` | yes | `{ pickup, destination }` matching UI `RequirementLocation` |
| `timing` | `Json` | yes | `{ pickupAt: ISO8601, deliveryBy?: ISO8601 }` |
| `materialDescription` | `string` | yes | min 10 chars |
| `quantity` | `Decimal` | yes | positive, max 1_000_000 |
| `quantityUnit` | enum | yes | `MT` \| `UNITS` \| `TRIPS` |
| `vehicleType` | enum | yes | `VEHICLE_TYPES` in `types.ts` |
| `vehicleRequirements` | `string` | yes | max 500 chars |
| `additionalInstructions` | `string` | no | max 2000 chars |
| `clientBudgetAmount` | `Decimal(14,2)` | no | **client-only**; never vendor APIs |
| `singleTruck` | `boolean` | yes | default `true` |
| `pricingPolicyVersionId` | `string?` | set on publish | |
| `publishedAt` | `DateTime?` | set on publish | |
| `createdAt` / `updatedAt` | `DateTime` | auto | |

### Persistence (Prisma)

`LoadRequirement` stores contract fields plus `createdByUserId`, `version` (optimistic concurrency), and `cancelledAt`. JSON columns: `routeDetails` (`{ pickup, destination }`), `timing` (`{ pickupAt, deliveryBy? }`). Enums: `QuantityUnit`, `RequirementVehicleType`.

## Validation

- **Authoritative server rules** mirror `src/features/client-requirements/validation.ts` (`requirementFormSchema`).
- List query: `listQuerySchema` (search, status, vehicleType, sort, paging).
- Reject vendor payloads containing `clientBudgetInr` / `clientBudgetAmount`.

## API payloads

Base: `/api/client/companies/:companyId/requirements` (authenticated CLIENT membership).

### Create (`POST`)

```json
{
  "title": "Pune to Chennai steel",
  "pickup": { "label": "...", "city": "...", "state": "...", "pincode": "411001" },
  "destination": { "label": "...", "pincode": "600001" },
  "timing": { "pickupAt": "2026-10-15T08:00:00.000Z", "deliveryBy": "2026-10-16T20:00:00.000Z" },
  "materialDescription": "HR coils palletized",
  "quantity": 24,
  "quantityUnit": "MT",
  "vehicleType": "OPEN_BODY",
  "vehicleRequirements": "32 ft MXL, tarpaulin",
  "clientBudgetInr": "72000.50",
  "additionalInstructions": "Gate pass required",
  "singleTruck": true
}
```

Response: `ClientRequirementDetail` with `status: "DRAFT"`.

### Update (`PATCH`, DRAFT only)

Partial of create body; immutable fields: `id`, `clientCompanyId`, `publishedAt`.

### List (`GET`)

Query params per `RequirementsListQuery`. Response:

```json
{
  "items": [/* ClientRequirementListItem */],
  "total": 42,
  "page": 1,
  "pageSize": 20
}
```

Vendor list endpoints must omit `clientBudgetInr` and use `showClientBudget: false` in UI.

## Status transitions

| From | Action | To | Who |
|------|--------|-----|-----|
| `DRAFT` | publish | `PUBLISHED` | COMPANY_ADMIN, active company |
| `DRAFT` | cancel | `CANCELLED` | COMPANY_ADMIN |
| `PUBLISHED` | accept bid | `AWARDED` | COMPANY_ADMIN (bid flow) |
| `PUBLISHED` | close | `CLOSED` | COMPANY_ADMIN |
| `PUBLISHED` | cancel | `CANCELLED` | COMPANY_ADMIN |
| `AWARDED` | close | `CLOSED` | COMPANY_ADMIN / operator |

**Editable fields:** only `DRAFT` allows full form edit; `PUBLISHED` may allow narrow updates (product TBD — default none).

## Authorization

- `requireCompanyAccess({ kind: "CLIENT", minRole: "COMPANY_ADMIN" })` for create/publish/cancel/close.
- `COMPANY_MEMBER` read-only list/detail (without budget if role restricted — default show budget for client roles).
- Onboarding: block publish when company `status !== ACTIVE` (align with onboarding guards).

## Integration contracts (out of scope here)

- TMS trip handoff remains via existing `TripLink` / outbox — no TMS schema changes in Phase 3 prep.
- Pricing snapshot on publish uses `PricingPolicyVersion` (existing).

## Vendor discovery (future)

Published rows expose normalized route (`routeDetails`, summaries), `timing`, material, quantity, `vehicleType`, `vehicleRequirements`, and `singleTruck` via `toVendorDiscoveryFields()` — **no** `clientBudgetAmount`. Matching/ranking APIs are out of scope for Phase 3.

## Readiness

| Area | Ready? |
|------|--------|
| UI types + Zod | Yes |
| API routes / Prisma fields | Yes |
| Auth/membership helpers | Yes (`requireCompanyAccess`, `requireApprovedOnboarding`) |
| Status machine | Enforced in `src/lib/client-requirements/lifecycle.ts` + service |
| Client UI route | `/client/requirements` (fixtures preview: `/dev/client-requirements-preview`) |
