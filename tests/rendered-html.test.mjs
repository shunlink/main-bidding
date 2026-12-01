import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render(path = "/") {
  const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
  return fetch(new URL(path, base), { headers: { accept: "text/html" } });
}

test("server-renders the public SHUN LINK experience and product metadata", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>SHUN LINK .* Every Load\. Linked\. Moved\.<\/title>/i);
  assert.match(html, /Every load/i);
  assert.match(html, /Find a truck/i);
  assert.match(html, /\/brand\/.*\.webp/i);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("keeps the employee operations core at its dedicated route", async () => {
  const response = await render("/ops");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /SHUN LINK Control .* Employee Operations/i);
  assert.match(html, /Loading your transport desk/i);
});

test("server-renders the transporter SHUN LINK TMS workspace", async () => {
  const response = await render("/tms");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /SHUN LINK TMS - Transport Operations Command Centre/i);
  assert.match(html, /Opening transporter operations workspace/i);
});

test("server-renders the individual employee webmail route", async () => {
  const response = await render("/mail");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>SHUN LINK Webmail<\/title>/i);
  assert.match(html, /Opening your secure mailbox/i);
});

test("ships the public site, operations core, transporter TMS, webmail and VPS package", async () => {
  const [page, publicSite, opsPage, core, tmsPage, tmsApp, tmsEnterpriseApp, tmsAdvancedApp, tmsOperationsConsole, tmsDomain, tmsEnterpriseDomain, tmsAdvancedDomain, tmsRoute, publicTrackingPage, webmailApp, databaseCore, webmailCore, resendProvider, schema, stateRoute, leadRoute, webmailRoute, resendWebhookRoute, hosting, packageJson, dockerfile, compose, caddy, tmsMigration, enterpriseMigration, advancedMigration, tripContextMigration, placementEtaMigration] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/public-site.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/ops/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/core-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/tms/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/transporter-tms-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/tms-enterprise-modules.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/tms-advanced-modules.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/tms-operations-console.tsx", import.meta.url), "utf8"),
    readFile(new URL("../db/transporter-tms.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/tms-enterprise.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/tms-advanced.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/tms/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/track/[token]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/webmail-app.tsx", import.meta.url), "utf8"),
    readFile(new URL("../db/core.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/webmail.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/resend-provider.ts", import.meta.url), "utf8"),
    readFile(new URL("../db/schema.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/state/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/leads/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/webmail/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/resend/webhook/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../Dockerfile", import.meta.url), "utf8"),
    readFile(new URL("../compose.yml", import.meta.url), "utf8"),
    readFile(new URL("../Caddyfile", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0007_special_lila_cheney.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0008_calm_expediter.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0009_fast_jack_power.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0010_chubby_scrambler.sql", import.meta.url), "utf8"),
    readFile(new URL("../drizzle/0011_cynical_excalibur.sql", import.meta.url), "utf8"),
  ]);
  assert.match(page, /<PublicSite \/>/);
  assert.match(publicSite, /Different loads|One strong link/i);
  assert.match(publicSite, /\/company\/about/);
  assert.match(opsPage, /<CoreApp \/>/);
  assert.match(core, /createIndent|acceptQuote|advanceTrip|markPaid|Client enquiries/);
  assert.match(core, /SHUN LINK Mail Desk|Compose email|Internal note|Internet mail relay/);
  assert.match(core, /Open SHUN LINK TMS|href="\/tms"/);
  assert.match(tmsPage, /<TransporterTmsApp \/>/);
  assert.match(tmsApp, /Client indents|Placement desk|Trips & tracking|Clients & suppliers|Vehicle registry|Billing & settlement|MIS & profitability/i);
  assert.match(tmsApp, /Reports, exports & MIS|ContextualFilterBar|TripsTableV2|CommandCentreV2|UnifiedMIS/);
  assert.match(tmsApp, /OverviewDashboard|EXECUTIVE SNAPSHOT|Transport overview|\["overview", "OV", "Overview"\]/);
  assert.match(tmsApp, /Vehicle placement ETA \(hours\)|placementEtaHours|PLACEMENT ETA BREACHED BY|setInterval|tms-placement-card/);
  assert.match(tmsApp, /Direct owner|Market broker|Fleet vendor|Client sell rate|Supplier amount|Projected gross margin/i);
  assert.match(tmsApp, /Quotations & rates|Vendor RFQ & bids|Live tracking & alerts|LR, E-way & POD|Ledgers & ageing|Branches & approvals/i);
  assert.match(tmsEnterpriseApp, /Quote before the indent arrives|RFQ, compare and award|Freight document control|LTL & EXIM|Integration command centre|Export client MIS/i);
  assert.match(tmsAdvancedApp, /GST FREIGHT ACCOUNTING|maker-checker|FLEET, OWNER & DRIVER ECONOMICS|GEOFENCE & SLA AUTOMATION|DRIVER APP & WHATSAPP WORKFLOW|MULTI-BRANCH HIERARCHY|LIVE TRANSPORTER MIS/i);
  assert.match(tmsOperationsConsole, /Network command centre|All trips in one operating table|Current menu|Supplier type|Vehicle type|Alert severity|GST mode|Employee role|Management information hub|Schedule MIS/i);
  assert.match(tmsOperationsConsole, /active === "parties"|active === "vehicles"|active === "documents"|active === "accounting"|active === "admin"/);
  assert.match(tmsOperationsConsole, /--tms-filter-count|fields\.length/);
  assert.match(tmsOperationsConsole, /filterTmsState|tripContexts|branch_id|invoiceTrips/);
  assert.match(tmsOperationsConsole, /Everything important, in one glance|NETWORK PULSE|MOVEMENT GRAPH|FINANCE SNAPSHOT|AGEING GRAPH/);
  assert.match(tmsOperationsConsole, /draggable|shunlink-tms-overview-layout-v1|localStorage|Reset layout|Move .* left|Drag .* to rearrange/);
  assert.match(tmsDomain, /createTmsIndent|placeTmsVehicle|advanceTmsTrip|addTmsDocument|createTmsClientInvoice|submitTmsSupplierBill|recordTmsPayment/);
  assert.match(tmsDomain, /placement_eta_hours|placementEtaHours|placement_deadline_at|PRAGMA table_info\(tms_indents\)/);
  assert.match(tmsDomain, /Supplier KYC must be verified|Vehicle documents must be verified|Verified POD is required/);
  assert.match(tmsEnterpriseDomain, /createSalesQuote|convertQuoteToIndent|createVendorRfq|awardVendorBid|issueLrDocument|recordTrackingPing|registerUploadedFile|queueIntegrationJob/);
  assert.match(tmsAdvancedDomain, /createBatchInvoice|createVoucher|approveVoucher|allocateVoucher|addFuelEntry|addFastagEntry|recordSmartTrackingPing|createPublicTrackingLink|assignDriverToTrip|createDriverTask/);
  assert.match(tmsAdvancedDomain, /assignTripContext|tms_trip_contexts|Legacy lane mapping/);
  assert.match(tmsAdvancedDomain, /Only delivered trips with verified POD can be invoiced|Maker cannot approve the same voucher|Allocation exceeds/);
  assert.match(publicTrackingPage, /SECURE LIVE TRIP VIEW|exact driver and commercial details are never exposed/i);
  assert.match(tmsRoute, /createIndent|placeVehicle|advanceTrip|createClientInvoice|submitSupplierBill|auditSupplierBill|recordPayment/);
  assert.match(webmailApp, /Sign in to Webmail|Individual mailbox|External delivery live/);
  assert.match(databaseCore, /createLead|INSERT INTO leads/);
  assert.match(databaseCore, /createMailThread|sendMailMessage|updateMailThread|markMailRead/);
  assert.match(webmailCore, /authenticateWebmail|webmailUserFromToken|composeWebmail|replyWebmail|processResendWebhook/);
  assert.match(resendProvider, /sendResendEmail|verifyResendWebhook|retrieveResendEmail/);
  assert.match(schema, /export const indents|export const quotes|export const trips|export const ledgerEntries|export const leads/);
  assert.match(schema, /export const tmsClients|export const tmsSuppliers|export const tmsVehicles|export const tmsIndents|export const tmsPlacements|export const tmsTrips|export const tmsClientInvoices|export const tmsSupplierBills/);
  assert.match(stateRoute, /createCustomer|createTripException|resolveTripException|createComplianceRecord/);
  assert.match(tmsMigration, /CREATE TABLE `tms_clients`|CREATE TABLE `tms_suppliers`|CREATE TABLE `tms_vehicles`|CREATE TABLE `tms_indents`|CREATE TABLE `tms_placements`|CREATE TABLE `tms_trips`|CREATE TABLE `tms_client_invoices`|CREATE TABLE `tms_supplier_bills`/);
  assert.match(enterpriseMigration, /CREATE TABLE `tms_branches`|CREATE TABLE `tms_sales_quotes`|CREATE TABLE `tms_vendor_rfqs`|CREATE TABLE `tms_lr_documents`|CREATE TABLE `tms_tracking_pings`|CREATE TABLE `tms_approval_tasks`|CREATE TABLE `tms_audit_log`/);
  assert.match(advancedMigration, /CREATE TABLE `tms_finance_invoices`|CREATE TABLE `tms_vouchers`|CREATE TABLE `tms_payment_allocations`|CREATE TABLE `tms_driver_ledger`|CREATE TABLE `tms_fuel_entries`|CREATE TABLE `tms_tracking_rules`|CREATE TABLE `tms_branch_hierarchy`|CREATE TABLE `tms_driver_tasks`/);
  assert.match(tripContextMigration, /CREATE TABLE `tms_trip_contexts`|idx_tms_trip_contexts_branch_trip/);
  assert.match(placementEtaMigration, /ALTER TABLE `tms_indents` ADD `placement_eta_hours` integer DEFAULT 4 NOT NULL/);
  assert.match(schema, /export const tmsTripContexts/);
  assert.match(schema, /placementEtaHours: integer\("placement_eta_hours"\)/);
  assert.match(schema, /export const mailUsers|export const mailSessions|export const mailProviderEvents/);
  assert.match(leadRoute, /createLead|status: 201/);
  assert.match(webmailRoute, /__Host-shunlink_mail_session|HttpOnly; Secure; SameSite=Strict; Priority=High|Cross-origin request rejected/);
  assert.match(webmailRoute, /clear-site-data/);
  assert.match(resendWebhookRoute, /verifyResendWebhook|Webhook payload too large|Invalid webhook signature/);
  assert.match(hosting, /"d1": "DB"/);
  assert.match(hosting, /"r2": "FILES"/);
  assert.match(packageJson, /"start": "next start"|resend/);
  assert.match(dockerfile, /npm.*run.*start/);
  assert.match(compose, /shunlink_state|condition: service_healthy/);
  assert.match(caddy, /basic_auth|Strict-Transport-Security|mail\.shunlink\.in|\/api\/resend\/webhook/);
  assert.match(caddy, /Content-Security-Policy|Cross-Origin-Opener-Policy|X-Robots-Tag/);
  assert.match(caddy, /@internal path \/ops\* \/tms\* \/api\/state\* \/api\/tms\*/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  await access(new URL("../public/shun-link-logo.webp", import.meta.url));
  await access(new URL("../public/og.webp", import.meta.url));
  await assert.rejects(access(new URL("../app/_sites-preview/SkeletonPreview.tsx", import.meta.url)));
});
