# Client requirements UI (portal preparation)

Isolated UI for client companies to create and manage load requirements in the bidding service. Components live under `src/features/client-requirements/` and `src/components/client-requirements/`. A development preview is available at `/dev/client-requirements-preview` (fixtures only).

Production client portal: `/client/requirements` (authenticated, live API). For API/schema details see [`phase3-client-requirements-contract.md`](./phase3-client-requirements-contract.md).

## UI surfaces

| Component | Purpose |
|-----------|---------|
| `ClientDashboardSummary` | Counts by status and upcoming pickups |
| `RequirementsToolbar` | Search, status/vehicle filters, sort |
| `RequirementsTable` | Tabular list with status, route, vehicle, quantity, pickup, updated |
| `RequirementsPagination` | Client-side paging over in-memory/API-fed lists |
| `RequirementDetailsView` | Read-only detail; optional client budget block |
| `RequirementForm` | Create/edit with client-side validation |
| `ClientRequirementsWorkspace` | Composes list, detail, and create panels |

## Required fields and validation (client-side)

Validation is implemented in `src/features/client-requirements/validation.ts` (Zod). Server validation remains authoritative.

| Field | Rules |
|-------|--------|
| `title` | 5–120 characters, trimmed |
| `pickup.label` | Min 3 characters |
| `destination.label` | Min 3 characters |
| `pickup.pincode` / `destination.pincode` | Optional; if set, 6 digits |
| `timing.pickupAt` | Required; valid datetime |
| `timing.deliveryBy` | Optional; must be after pickup if set |
| `materialDescription` | Min 10 characters |
| `quantity` | Positive number, max 1_000_000 |
| `quantityUnit` | `MT` \| `UNITS` \| `TRIPS` |
| `vehicleType` | One of `VEHICLE_TYPES` in `types.ts` |
| `vehicleRequirements` | Max 500 characters |
| `clientBudgetInr` | Optional; positive decimal, up to 2 fraction digits |
| `additionalInstructions` | Max 2000 characters |

### Client budget visibility

- Render budget only in client-authenticated contexts (`RequirementDetailsView` with `showClientBudget={true}`, form section with `ClientOnlyNotice`).
- Vendor-facing pages must pass `showClientBudget={false}` and must not receive budget fields from APIs intended for vendors.
- Aligns with architecture invariant: vendor budget / client budget hidden per query layer.

## Proposed API operations

Base path assumes `NEXT_PUBLIC_BASE_PATH` (e.g. `/bidding`). All routes require an authenticated session and active **CLIENT** `PlatformMembership` for the target `companyId` (Phase 2).

| Operation | Proposed method & path | Request | Response |
|-----------|------------------------|---------|----------|
| List requirements | `GET /api/client/companies/:companyId/requirements` | Query: `search`, `status`, `vehicleType`, `sortBy`, `sortDir`, `page`, `pageSize` | `{ items: ClientRequirementListItem[], total, page, pageSize }` |
| Get detail | `GET /api/client/companies/:companyId/requirements/:id` | — | `ClientRequirementDetail` (includes `clientBudgetInr` when permitted) |
| Create draft | `POST /api/client/companies/:companyId/requirements` | `RequirementFormValues` + optional `singleTruck` | `{ id, status: "DRAFT", ... }` |
| Update draft | `PATCH /api/client/companies/:companyId/requirements/:id` | Partial form payload | Updated detail |
| Publish | `POST /api/client/companies/:companyId/requirements/:id/publish` | — | Status `PUBLISHED`, `publishedAt`, pricing snapshot |
| Cancel | `POST /api/client/companies/:companyId/requirements/:id/cancel` | Optional reason | Status `CANCELLED` |
| Close | `POST /api/client/companies/:companyId/requirements/:id/close` | — | Status `CLOSED` |

**Schema note:** Phase 1 `LoadRequirement` stores `title`, `originSummary`, `destinationSummary`, and optional `clientBudgetAmount`. Extended fields (timing, material, quantity, vehicle metadata) may require JSON columns or related tables — map UI `RequirementFormValues` to persistence in Phase 2.

Suggested mapping until expanded schema exists:

- `originSummary` / `destinationSummary` ← formatted pickup/destination labels
- `clientBudgetAmount` ← parsed `clientBudgetInr`
- Additional form fields ← structured JSON blob or child records (TBD)

## Requirement states and transitions

Aligned with Prisma `LoadRequirementStatus`:

| Status | Meaning (client UI) |
|--------|---------------------|
| `DRAFT` | Editable; not visible to vendors |
| `PUBLISHED` | Open for vendor bids |
| `AWARDED` | Winning bid accepted (read-only for most edits) |
| `CLOSED` | Requirement ended without cancel |
| `CANCELLED` | Voided by client or operator |

**Proposed transitions (backend must enforce):**

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> PUBLISHED: publish
  DRAFT --> CANCELLED: cancel
  PUBLISHED --> AWARDED: accept bid
  PUBLISHED --> CLOSED: close
  PUBLISHED --> CANCELLED: cancel
  AWARDED --> CLOSED: close / handoff complete
```

UI behavior:

- `RequirementForm` exposes **Save draft** only; **Publish** is disabled until `onPublish` API wiring exists.
- No simulated success for publish/cancel/close in the preparation UI.

## Loading, validation, and errors

| Concern | UI behavior |
|---------|-------------|
| List loading | `RequirementLoadingState` / `ClientDashboardSummary` `loading` prop |
| Empty list | `RequirementEmptyState` |
| Client validation | Inline field errors from `validateRequirementForm` |
| Missing `onSubmit` | Non-destructive message; no fake persistence |
| Server validation | Map 4xx body to `serverError` on `RequirementForm` / workspace |
| Server 5xx | Generic message via `RequirementFormSubmissionState` |
| Submit in flight | `submitPhase: "submitting"` disables inputs |

Integrators should pass `submitPhase` and `serverError` from data hooks once mutations exist.

## Phase 2 dependencies

1. **Authentication** — Session required; redirect unauthenticated users (pattern: `app/dashboard/page.tsx`).
2. **Company context** — Active CLIENT membership; company switcher if user has multiple client companies.
3. **Authorization** — `requireCompanyAccess` with `MembershipKind.CLIENT` and role checks for publish/cancel.
4. **Onboarding** — Companies in `DRAFT` / pending onboarding may be blocked from publish (product rule TBD).
5. **Route integration** — Mount `ClientRequirementsWorkspace` on a protected route (e.g. `/client/requirements`) and replace fixture props with fetch/React Query hooks.
6. **Shared layout** — A client portal shell (nav, company selector) does not exist yet; adding it will touch shared `app/` layout files — coordinate with Phase 2 to avoid conflicting edits.

## Development fixtures

`src/features/client-requirements/fixtures/dev-sample-requirements.ts` — sample list/detail rows for `/dev/client-requirements-preview` only. Do not import from API routes or production pages.
