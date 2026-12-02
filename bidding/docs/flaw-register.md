# Bidding flaw register (baseline)

Generated during remediation pass. Gates at start:

| Gate | Result |
|------|--------|
| typecheck | Pass |
| build | See latest `npm run build` |
| lint | Pass (after test import fixes) |
| test | Re-run `npm run test` with DATABASE_URL for full integration suites |

## Remediation applied (summary)

- P0: Trip detail shell pathname, legacy `/trips` redirect, dev routes gated in prod, empty-vehicles on hero shell, orphan route removed
- P1: Bookmark stub removed, top bar notifications/account non-clickable, fleet search routes to `/vendor/fleet`, Ctrl+K badge removed
- P2: `parseJsonBody` / `messageFromApiBody`, client+vendor fetch hardening, verify API 400 errors, trip reload/tracking errors
- P3: Removed dead `vendor-tms-workspace`, `client-static-pages`; not-found → `/login`; vendor company empty states
- Images: `ClientAssetImage` + migrations (sidebar, KPI, fleet truck, shipper hero)

Remediation phases map to plan todos in `.cursor/plans/`.