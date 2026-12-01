# TMS ↔ Bidding onboarding approval integration

## Employee identity (broker OS / TMS Admin UI)

1. Reviewer must have an active **Webmail** session (`__Host-shunlink_mail_session` cookie on the same site).
2. `GET/POST /api/bidding-admin` resolves the employee via `db/tms-employee-session.ts` — **no client-supplied `actorEmail`**.
3. Email must exist in `tms_users` with role `Administrator`, `Operations Manager`, or `Finance Manager` and `status = Active`.

## Bidding service trust boundary

Internal routes under `/api/internal/tms-admin/*` require:

- `Authorization: Bearer <BIDDING_TMS_ADMIN_SECRET>`
- HMAC actor attestation headers signed by the broker proxy (`db/bidding-admin-proxy.ts`):
  - `X-TMS-Actor-Id`, `X-TMS-Actor-Email`, `X-TMS-Actor-Role`
  - `X-TMS-Actor-Timestamp`, `X-TMS-Actor-Signature`

The bidding service **does not** accept actor identity from browser clients. Forged headers without a valid signature fail closed.

## Audit

`OnboardingDecision` stores `tmsActorId`, `tmsActorEmail`, decision, reason, and timestamps. `logAuditEvent` includes `tmsActorId`, role, and `decidedAt`.

## Pending product integration

- Dedicated TMS login (without Webmail) is **not** implemented. Until a TMS session exists, reviewers must authenticate through Webmail on the same origin.
- Cross-subdomain deployments must align cookie `Domain` / SSO or replace Webmail resolution with the future TMS IdP contract.
