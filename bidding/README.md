# ShunLink Bidding Platform

Standalone freight bidding marketplace (Phase 1 foundation, Phase 2 auth/onboarding, Phase 3 client load requirements). Lives in `bidding/` within the SHUN LINK monorepo and does **not** replace or connect directly to the TMS database.

Production URL (planned): `https://shunlink.in/bidding`

## Prerequisites

- Node.js ≥ 22.13
- Docker Desktop (for local PostgreSQL)
- npm

## Local setup

```bash
cd bidding
cp .env.example .env
# Edit AUTH_SECRET (32+ characters)
# Optional local OTP: BIDDING_DEV_OTP_ADAPTER="true"

docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3001/bidding` (default base path).

### Website + bidding together (local)

From the **repo root** (marketing site on port 3000, bidding on 3001):

```bash
npm run dev:with-bidding
```

Set `BIDDING_DEV_URL=http://localhost:3001` on the root app (the dev script sets this automatically). Then open:

- Marketing site: `http://localhost:3000`
- Bidding portal: `http://localhost:3000/bidding` (proxied) **or** `http://localhost:3001/bidding` (direct)

Link from the marketing site to `/bidding` — other routes stay on the main site.

Seed operator (local only): `operator@example.com` / `ChangeMeNow123!`

### Auth errors (`no matching decryption secret`)

This means the session cookie was encrypted with a **different** `AUTH_SECRET` than the running app (common after changing `.env` or building without `.env` loaded). Fix:

1. Set a stable `AUTH_SECRET` (32+ chars) and `AUTH_URL` (e.g. `http://localhost:3001/bidding/api/auth` for local `npm start`).
2. Run `npm run build` again, then `npm start`.
3. Clear site cookies for `localhost:3001` (or sign in in a private window).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server on port 3001 |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run test` | Unit/integration tests |
| `npm run db:migrate` | Create/apply migrations (dev) |
| `npm run db:migrate:deploy` | Apply migrations (CI/prod) |
| `npm run db:seed` | Seed reference data |
| `npm run outbox:process` | Process one batch of pending TMS outbox events |
| `npm run outbox:worker` | Long-running outbox drainer (production worker) |

## Health check

`GET /bidding/api/health` returns application and database status without secrets.

## Phase 2 flows

| Flow | Path |
|------|------|
| Register | `/register` |
| Sign in | `/login` |
| Verify email/SMS | `/verify` |
| Forgot password | `/forgot-password` |
| Company onboarding | `/onboarding` |
| Client load requirements | `/client/requirements` |

TMS administrators review submissions from **TMS → Admin → Bidding Approval** (proxied via root `/api/bidding-admin` when `BIDDING_SERVICE_URL` and `BIDDING_TMS_ADMIN_SECRET` are set on both apps).

## TMS integration (Phase 2)

Set `TMS_INTEGRATION_BASE_URL` and `BIDDING_TMS_INTEGRATION_SECRET` (see `.env.example`). In production, run `npm run outbox:worker` or the `bidding-outbox-worker` service in `docker-compose.prod.yml`. See [phase6 TMS handoff](./docs/phase6-tms-handoff.md) and [outbox operations](./docs/outbox-operations.md).

## Documentation

- [Phase 6 TMS handoff](./docs/phase6-tms-handoff.md)
- [Outbox operations](./docs/outbox-operations.md)
- [Phase 3 client requirements contract](./docs/phase3-client-requirements-contract.md)
- [Client requirements UI](./docs/client-requirements-ui.md)
- [Architecture](./docs/architecture.md)
- [Onboarding policy](./docs/onboarding-policy.md)
- [Open questions](./docs/open-questions.md)

## Base path for local development

To run without a prefix (root hosting):

```env
NEXT_PUBLIC_BASE_PATH=""
```

Restart the dev server after changing base path or auth URLs.
