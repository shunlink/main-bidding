# SHUN LINK

SHUN LINK combines a public freight-network website with a database-backed employee operating system.

- `/` introduces the network to shippers, transport partners, fleet owners and the general public, with truck-request and partnership enquiry flows.
- `/ops` is the internal vehicle-placement workspace for managing indents, quotes, vehicles, trips, documents, margins, receivables and settlements.
- `/tms` is SHUN LINK's transporter-management workspace for receiving multiple clients' indents, sourcing vehicles from direct owners, market brokers and fleet vendors, placing vehicles, executing trips, controlling documents, billing clients and settling capacity suppliers.
- Public quote and partnership forms save enquiries to the database, where employees can review them under **Client enquiries**.
- **Mail Desk** provides a shared employee inbox for `admin@`, `operations@`, `accounts@` and `support@shunlink.in`, including compose/reply, internal notes, assignment, priority, status and operational record links.

Mail Desk messages are persisted immediately. The individual employee dashboard uses Resend for external delivery and inbound mail after production activation; internal notes and team workflow stay active independently.

## Individual employee webmail

The `/mail` surface is served at `mail.shunlink.in` in production. Hritesh, Gaurav, Suunil and Founder each receive a private `@shunlink.in` mailbox with their own password and 12-hour session. Server-side ownership checks isolate every conversation and message. Mail between these employees is delivered immediately inside SHUN LINK. Once `RESEND_API_KEY` is configured, external messages are sent through Resend and delivery, delay, bounce, suppression and complaint events update the message history.

Resend posts signed events to `https://mail.shunlink.in/api/resend/webhook`. The route verifies the raw payload with `RESEND_WEBHOOK_SECRET`, ignores replayed event IDs, retrieves inbound message content from Resend, and routes only recognized employee addresses into private mailboxes. Add the Resend-provided MX, SPF and DKIM records before enabling production sending and receiving.

Production password hashes are generated on the VPS by `scripts/provision-webmail.sh`. Plaintext temporary credentials are written once with owner-only permissions to `/home/shunlink/SHUNLINK-WEBMAIL-CREDENTIALS.txt`; credentials and hashes are never committed to source control.

## Core workflow

1. Create and publish a customer indent.
2. Collect and compare private transporter quotes.
3. Select an available verified vehicle.
4. Create and advance the trip from assignment to delivery.
5. Track LR, e-Way Bill and POD records.
6. Close customer receivables and transporter payables while protecting broker margin.

## Transporter TMS workflow

The TMS is an independent transporter operating system. SHUN LINK is the transporter serving multiple client accounts. A client gives SHUN LINK an indent; the placement team sources capacity from a direct truck owner, a market broker or a fleet vendor. A confirmed placement locks the client sell rate, supplier buy rate, vehicle, driver and advance, and opens a trip with its own operational and financial file.

The existing broker marketplace remains separate. It can later become an optional capacity source, but it is not the TMS system of record.

Current TMS modules:

- Client accounts, locations, contacts, credit terms and lane-rate contracts
- Direct owner, market broker and fleet-vendor masters with PAN, GST, bank and KYC status
- Vehicle, owner and driver registry with RC, insurance, permit, fitness and PUC control
- Client indent register with reporting SLA, sell rate, material and placement quantity
- Placement desk with verified-supplier and verified-vehicle gates, buy rate and advance capture
- Trip milestones, tracking events, operational exceptions and trip expenses
- LR, e-Way Bill, POD and master-document verification
- Client tax invoices, receipts, supplier bills, bill audit, advance adjustment and settlement
- Per-trip sell/buy/expense contribution plus client and supplier MIS

## Local development

```bash
npm install
npm run dev
```

Quality checks:

```bash
npx tsc --noEmit
npm run lint
npm run build
node --test tests/rendered-html.test.mjs tests/resend-helpers.test.mjs
```

Database migrations live in `drizzle/`; the application uses the `DB` D1 binding declared in `.openai/hosting.json`.

## VPS deployment

The production package runs as two Docker Compose services:

- `app`: the built application and a persistent local D1-compatible database runtime.
- `caddy`: HTTPS, compression, security headers and password protection for `/ops`, `/tms`, `/api/state` and `/api/tms`.

Create `.env.production` from `.env.production.example`, then run:

```bash
docker compose up -d --build
docker compose ps
```

On a fresh SHUN LINK VPS, `scripts/deploy-vps.sh` creates the protected operations credentials and launches the complete stack. The credentials are written with owner-only permissions to `/home/shunlink/SHUNLINK-CREDENTIALS.txt`.

Database state is stored in the named `shunlink_state` volume. Run `scripts/backup.sh` to create a compressed backup under `/opt/shunlink/backups`; backups older than 14 days are removed automatically.
