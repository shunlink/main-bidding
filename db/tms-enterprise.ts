import { env } from "./cloudflare-env";
import { createTmsIndent, placeTmsVehicle } from "./transporter-tms";
import { assignTripContext } from "./tms-advanced";

function db() {
  if (!env.DB) throw new Error("Cloudflare D1 binding DB is unavailable");
  return env.DB;
}

function id(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

function text(input: Record<string, unknown>, key: string) {
  const value = String(input[key] ?? "").trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function amount(value: unknown, label: string, allowZero = false) {
  const number = Number(value);
  if (!Number.isFinite(number) || (allowZero ? number < 0 : number <= 0) || number > 100_000_000) throw new Error(`${label} must be valid`);
  return Math.round(number);
}

const schema = [
  `CREATE TABLE IF NOT EXISTS tms_branches (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL DEFAULT '', gstin TEXT NOT NULL DEFAULT '', lr_prefix TEXT NOT NULL DEFAULT 'SL', invoice_prefix TEXT NOT NULL DEFAULT 'SL', status TEXT NOT NULL DEFAULT 'Active')`,
  `CREATE TABLE IF NOT EXISTS tms_users (id TEXT PRIMARY KEY, branch_id TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, role TEXT NOT NULL, department TEXT NOT NULL, approval_limit INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_sales_quotes (id TEXT PRIMARY KEY, quote_number TEXT NOT NULL UNIQUE, version INTEGER NOT NULL DEFAULT 1, client_id TEXT NOT NULL, branch_id TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, vehicle_type TEXT NOT NULL, material TEXT NOT NULL, quoted_rate INTEGER NOT NULL, validity_date TEXT NOT NULL, transit_hours INTEGER NOT NULL DEFAULT 24, status TEXT NOT NULL DEFAULT 'Draft', client_reference TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL, approved_by TEXT NOT NULL DEFAULT '', converted_indent_id TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_vendor_rfqs (id TEXT PRIMARY KEY, rfq_number TEXT NOT NULL UNIQUE, indent_id TEXT NOT NULL, branch_id TEXT NOT NULL, closes_at TEXT NOT NULL, target_rate INTEGER NOT NULL DEFAULT 0, invited_supplier_ids TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Open', awarded_bid_id TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_vendor_bids (id TEXT PRIMARY KEY, rfq_id TEXT NOT NULL, supplier_id TEXT NOT NULL, vehicle_id TEXT NOT NULL DEFAULT '', amount INTEGER NOT NULL, advance_requested INTEGER NOT NULL DEFAULT 0, reporting_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Submitted', source_channel TEXT NOT NULL DEFAULT 'Phone', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_lr_documents (id TEXT PRIMARY KEY, lr_number TEXT NOT NULL UNIQUE, trip_id TEXT NOT NULL UNIQUE, branch_id TEXT NOT NULL, consignor TEXT NOT NULL, consignee TEXT NOT NULL, goods_description TEXT NOT NULL, packages INTEGER NOT NULL DEFAULT 1, actual_weight INTEGER NOT NULL DEFAULT 0, charged_weight INTEGER NOT NULL DEFAULT 0, invoice_number TEXT NOT NULL DEFAULT '', eway_bill_number TEXT NOT NULL DEFAULT '', eway_valid_until TEXT NOT NULL DEFAULT '', risk_type TEXT NOT NULL DEFAULT 'Owner risk', status TEXT NOT NULL DEFAULT 'Issued', issued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, issued_by TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tms_file_assets (id TEXT PRIMARY KEY, document_id TEXT NOT NULL, storage_key TEXT NOT NULL UNIQUE, file_name TEXT NOT NULL, content_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, uploaded_by TEXT NOT NULL, uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_tracking_pings (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, source TEXT NOT NULL, latitude TEXT NOT NULL, longitude TEXT NOT NULL, location_text TEXT NOT NULL DEFAULT '', speed_kph INTEGER NOT NULL DEFAULT 0, heading INTEGER NOT NULL DEFAULT 0, event_at TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_alerts (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, alert_type TEXT NOT NULL, severity TEXT NOT NULL DEFAULT 'Medium', summary TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Open', owner TEXT NOT NULL DEFAULT 'Control Tower', acknowledged_at TEXT NOT NULL DEFAULT '', resolved_at TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_drivers (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE, licence_number TEXT NOT NULL UNIQUE, licence_valid_until TEXT NOT NULL, supplier_id TEXT NOT NULL, bank_status TEXT NOT NULL DEFAULT 'Pending', kyc_status TEXT NOT NULL DEFAULT 'Pending', rating INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_fleet_costs (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, vehicle_id TEXT NOT NULL, cost_type TEXT NOT NULL, quantity TEXT NOT NULL DEFAULT '', amount INTEGER NOT NULL, odometer_km INTEGER NOT NULL DEFAULT 0, vendor_name TEXT NOT NULL DEFAULT '', reference TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Recorded', occurred_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS tms_ltl_consignments (id TEXT PRIMARY KEY, consignment_number TEXT NOT NULL UNIQUE, client_id TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, packages INTEGER NOT NULL, weight_kg INTEGER NOT NULL, volume_cft INTEGER NOT NULL DEFAULT 0, freight_amount INTEGER NOT NULL, trip_id TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Booked', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_exim_jobs (id TEXT PRIMARY KEY, job_number TEXT NOT NULL UNIQUE, client_id TEXT NOT NULL, trip_id TEXT NOT NULL DEFAULT '', movement_type TEXT NOT NULL, container_number TEXT NOT NULL, container_size TEXT NOT NULL, seal_number TEXT NOT NULL DEFAULT '', shipping_line TEXT NOT NULL DEFAULT '', port_cfs TEXT NOT NULL, free_days INTEGER NOT NULL DEFAULT 0, return_by TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Open', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_approval_tasks (id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, approval_type TEXT NOT NULL, requested_amount INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Pending', requested_by TEXT NOT NULL, approver_role TEXT NOT NULL, decision_note TEXT NOT NULL DEFAULT '', decided_at TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_audit_log (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, summary TEXT NOT NULL, before_json TEXT NOT NULL DEFAULT '', after_json TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_integration_jobs (id TEXT PRIMARY KEY, integration TEXT NOT NULL, job_type TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Queued', attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT NOT NULL DEFAULT '', payload_json TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_users_branch_role ON tms_users(branch_id, role)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_sales_quotes_client_status ON tms_sales_quotes(client_id, status, validity_date)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_vendor_rfqs_indent_status ON tms_vendor_rfqs(indent_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_vendor_bids_rfq_status ON tms_vendor_bids(rfq_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_lr_documents_eway_validity ON tms_lr_documents(eway_valid_until, status)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_file_assets_document ON tms_file_assets(document_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_tracking_pings_trip_time ON tms_tracking_pings(trip_id, event_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_alerts_status_severity ON tms_alerts(status, severity, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_drivers_supplier_status ON tms_drivers(supplier_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_fleet_costs_trip_type ON tms_fleet_costs(trip_id, cost_type)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_ltl_consignments_status_route ON tms_ltl_consignments(status, origin, destination)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_exim_jobs_status_return ON tms_exim_jobs(status, return_by)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_approval_tasks_status_role ON tms_approval_tasks(status, approver_role, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_audit_log_entity_time ON tms_audit_log(entity_type, entity_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_integration_jobs_status_updated ON tms_integration_jobs(status, updated_at)`,
];

async function audit(actor: string, action: string, entityType: string, entityId: string, summary: string, before: unknown = "", after: unknown = "") {
  await db().prepare(`INSERT INTO tms_audit_log(id,actor,action,entity_type,entity_id,summary,before_json,after_json) VALUES (?,?,?,?,?,?,?,?)`)
    .bind(id("AUD"), actor, action, entityType, entityId, summary, before ? JSON.stringify(before) : "", after ? JSON.stringify(after) : "").run();
}

export async function ensureTmsEnterpriseData() {
  const database = db();
  await database.batch(schema.map((statement) => database.prepare(statement)));
  const branchCount = await database.prepare(`SELECT COUNT(*) AS count FROM tms_branches`).first<{ count: number }>();
  if ((branchCount?.count ?? 0) > 0) return;
  const seeds = [
    `INSERT INTO tms_branches VALUES ('BR-HO','HO','Mumbai Head Office','Mumbai','Maharashtra','27AABCS8821Q1Z4','SL-MUM','SL-MUM','Active')`,
    `INSERT INTO tms_branches VALUES ('BR-PUN','PUN','Pune Operations','Pune','Maharashtra','27AABCS8821Q1Z4','SL-PUN','SL-PUN','Active')`,
    `INSERT INTO tms_branches VALUES ('BR-JAI','JAI','Jaipur Operations','Jaipur','Rajasthan','08AABCS8821Q1Z9','SL-JAI','SL-JAI','Active')`,
    `INSERT INTO tms_users VALUES ('USR-SUUNIL','BR-HO','Suunil Kumar','suunil@shunlink.in','Administrator','Management',10000000,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_users VALUES ('USR-HRITESH','BR-PUN','Hritesh','hritesh@shunlink.in','Operations Manager','Operations',100000,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_users VALUES ('USR-GAURAV','BR-HO','Gaurav','gaurav@shunlink.in','Finance Manager','Finance',500000,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_sales_quotes VALUES ('QTE-1001','SL-Q-1001',1,'CLI-APEX','BR-PUN','Pune','Chennai','32 ft MXL','Steel components',72000,'2026-09-15',36,'Approved','APX-RFQ-881','Rate includes toll; detention extra','Hritesh','Suunil Kumar','',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vendor_rfqs VALUES ('RFQ-1001','SL-RFQ-1001','IND-2403','BR-PUN','2026-09-02T12:00',44000,'SUP-WEST,SUP-SPEED','Open','','Hritesh',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vendor_bids VALUES ('VBID-1001','RFQ-1001','SUP-WEST','VEH-GJ7732',43000,10000,'2026-09-02T09:30','Submitted','Phone','Vehicle and driver ready',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_drivers VALUES ('DRV-001','Sanjay Jadhav','9975012844','MH142014008821','2029-05-10','SUP-OMKAR','Verified','Verified',46,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_drivers VALUES ('DRV-002','Iqbal Khan','9867018842','MH042012004417','2028-11-02','SUP-SPEED','Verified','Verified',44,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_tracking_pings VALUES ('PING-8898-1','TRP-8898','SIM','17.6599','75.9064','Solapur',54,110,'2026-09-01T10:30:00',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_alerts VALUES ('ALT-8895-1','TRP-8895','Detention','High','Vehicle waiting at destination beyond free time','Open','Control Tower','','',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_fleet_costs VALUES ('FC-8898-1','TRP-8898','VEH-MH4581','Toll','',860,0,'FASTag','TAG-88291','Recorded','2026-09-01T07:30:00')`,
    `INSERT INTO tms_ltl_consignments VALUES ('LTL-1001','SL-CN-1001','CLI-NORTH','Bhiwandi','Jaipur',18,860,210,18500,'','Booked',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_exim_jobs VALUES ('EXIM-1001','SL-EXIM-1001','CLI-MER','','Import','TLLU4821901','40 HC','SL882190','Maersk','JNPT CFS',5,'2026-09-08','Open',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_approval_tasks VALUES ('APR-1001','Vendor bid','VBID-1001','Rate approval',43000,'Pending','Hritesh','Operations Manager','','',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_audit_log VALUES ('AUD-1001','System','Seeded','TMS','Enterprise','Enterprise modules initialized','','',CURRENT_TIMESTAMP)`,
  ];
  await database.batch(seeds.map((statement) => database.prepare(statement)));
  await database.prepare(`PRAGMA optimize`).run();
}

export async function getTmsEnterpriseState() {
  await ensureTmsEnterpriseData();
  const database = db();
  const [branches, users, salesQuotes, vendorRfqs, vendorBids, lrDocuments, fileAssets, trackingPings, alerts, drivers, fleetCosts, ltlConsignments, eximJobs, approvalTasks, auditLog, integrationJobs] = await Promise.all([
    database.prepare(`SELECT * FROM tms_branches ORDER BY name`).all(),
    database.prepare(`SELECT u.*, b.name AS branch_name FROM tms_users u JOIN tms_branches b ON b.id=u.branch_id ORDER BY u.department,u.name`).all(),
    database.prepare(`SELECT q.*, c.name AS client_name, b.name AS branch_name FROM tms_sales_quotes q JOIN tms_clients c ON c.id=q.client_id JOIN tms_branches b ON b.id=q.branch_id ORDER BY q.created_at DESC`).all(),
    database.prepare(`SELECT r.*, i.indent_number,i.origin,i.destination,i.vehicle_type,i.client_id,c.name AS client_name FROM tms_vendor_rfqs r JOIN tms_indents i ON i.id=r.indent_id JOIN tms_clients c ON c.id=i.client_id ORDER BY r.created_at DESC`).all(),
    database.prepare(`SELECT v.*, s.name AS supplier_name,s.supplier_type,x.registration_number FROM tms_vendor_bids v JOIN tms_suppliers s ON s.id=v.supplier_id LEFT JOIN tms_vehicles x ON x.id=v.vehicle_id ORDER BY v.amount`).all(),
    database.prepare(`SELECT l.*,t.trip_number,t.registration_number,c.name AS client_name FROM tms_lr_documents l JOIN (SELECT t.*,v.registration_number FROM tms_trips t JOIN tms_vehicles v ON v.id=t.vehicle_id) t ON t.id=l.trip_id JOIN tms_clients c ON c.id=t.client_id ORDER BY l.issued_at DESC`).all(),
    database.prepare(`SELECT f.*,d.entity_type,d.entity_id,d.document_type FROM tms_file_assets f JOIN tms_documents d ON d.id=f.document_id ORDER BY f.uploaded_at DESC`).all(),
    database.prepare(`SELECT p.*,t.trip_number,v.registration_number FROM tms_tracking_pings p JOIN tms_trips t ON t.id=p.trip_id JOIN tms_vehicles v ON v.id=t.vehicle_id ORDER BY p.event_at DESC LIMIT 1000`).all(),
    database.prepare(`SELECT a.*,t.trip_number,v.registration_number FROM tms_alerts a JOIN tms_trips t ON t.id=a.trip_id JOIN tms_vehicles v ON v.id=t.vehicle_id ORDER BY CASE a.status WHEN 'Open' THEN 0 WHEN 'Acknowledged' THEN 1 ELSE 2 END,a.created_at DESC`).all(),
    database.prepare(`SELECT d.*,s.name AS supplier_name FROM tms_drivers d JOIN tms_suppliers s ON s.id=d.supplier_id ORDER BY d.status,d.name`).all(),
    database.prepare(`SELECT f.*,t.trip_number,v.registration_number FROM tms_fleet_costs f JOIN tms_trips t ON t.id=f.trip_id JOIN tms_vehicles v ON v.id=f.vehicle_id ORDER BY f.occurred_at DESC`).all(),
    database.prepare(`SELECT l.*,c.name AS client_name FROM tms_ltl_consignments l JOIN tms_clients c ON c.id=l.client_id ORDER BY l.created_at DESC`).all(),
    database.prepare(`SELECT e.*,c.name AS client_name FROM tms_exim_jobs e JOIN tms_clients c ON c.id=e.client_id ORDER BY e.created_at DESC`).all(),
    database.prepare(`SELECT * FROM tms_approval_tasks ORDER BY CASE status WHEN 'Pending' THEN 0 ELSE 1 END,created_at DESC`).all(),
    database.prepare(`SELECT * FROM tms_audit_log ORDER BY created_at DESC LIMIT 1000`).all(),
    database.prepare(`SELECT * FROM tms_integration_jobs ORDER BY updated_at DESC LIMIT 500`).all(),
  ]);
  return {
    branches: branches.results, users: users.results, salesQuotes: salesQuotes.results,
    vendorRfqs: vendorRfqs.results, vendorBids: vendorBids.results, lrDocuments: lrDocuments.results,
    fileAssets: fileAssets.results, trackingPings: trackingPings.results, alerts: alerts.results,
    drivers: drivers.results, fleetCosts: fleetCosts.results, ltlConsignments: ltlConsignments.results,
    eximJobs: eximJobs.results, approvalTasks: approvalTasks.results, auditLog: auditLog.results,
    integrationJobs: integrationJobs.results,
  };
}

export async function createBranch(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const branchId = id("BR");
  const code = text(input, "code").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  await db().prepare(`INSERT INTO tms_branches(id,code,name,city,state,gstin,lr_prefix,invoice_prefix,status) VALUES (?,?,?,?,?,?,?,?,?)`)
    .bind(branchId, code, text(input, "name"), text(input, "city"), String(input.state || ""), String(input.gstin || ""), String(input.lrPrefix || `SL-${code}`), String(input.invoicePrefix || `SL-${code}`), "Active").run();
  await audit(String(input.actor || "Administrator"), "Created", "Branch", branchId, `Created branch ${code}`);
  return { id: branchId };
}

export async function createTmsUser(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const userId = id("USR");
  await db().prepare(`INSERT INTO tms_users(id,branch_id,name,email,role,department,approval_limit,status) VALUES (?,?,?,?,?,?,?,?)`)
    .bind(userId, text(input, "branchId"), text(input, "name"), text(input, "email").toLowerCase(), text(input, "role"), text(input, "department"), amount(input.approvalLimit || 0, "approvalLimit", true), "Active").run();
  await audit(String(input.actor || "Administrator"), "Created", "User", userId, `Created ${String(input.role)} user`);
  return { id: userId };
}

export async function createSalesQuote(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const quoteId = id("QTE");
  const quoteNumber = `SL-Q-${Date.now().toString().slice(-7)}`;
  const quotedRate = amount(input.quotedRate, "quotedRate");
  const createdBy = String(input.createdBy || "Sales Desk");
  await db().batch([
    db().prepare(`INSERT INTO tms_sales_quotes(id,quote_number,version,client_id,branch_id,origin,destination,vehicle_type,material,quoted_rate,validity_date,transit_hours,status,client_reference,notes,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(quoteId, quoteNumber, 1, text(input, "clientId"), text(input, "branchId"), text(input, "origin"), text(input, "destination"), text(input, "vehicleType"), text(input, "material"), quotedRate, text(input, "validityDate"), amount(input.transitHours || 24, "transitHours"), "Pending approval", String(input.clientReference || ""), String(input.notes || ""), createdBy),
    db().prepare(`INSERT INTO tms_approval_tasks(id,entity_type,entity_id,approval_type,requested_amount,status,requested_by,approver_role) VALUES (?,?,?,?,?,?,?,?)`).bind(id("APR"), "Sales quote", quoteId, "Commercial approval", quotedRate, "Pending", createdBy, "Sales Manager"),
  ]);
  await audit(createdBy, "Created", "Sales quote", quoteId, `Created quote ${quoteNumber}`);
  return { id: quoteId, quoteNumber };
}

export async function approveSalesQuote(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const quoteId = text(input, "id");
  const actor = String(input.actor || "Sales Manager");
  const quote = await db().prepare(`SELECT * FROM tms_sales_quotes WHERE id=?`).bind(quoteId).first<Record<string, unknown>>();
  if (!quote || !["Draft", "Pending approval"].includes(String(quote.status))) throw new Error("Quote is not awaiting approval");
  await db().batch([
    db().prepare(`UPDATE tms_sales_quotes SET status='Approved',approved_by=? WHERE id=?`).bind(actor, quoteId),
    db().prepare(`UPDATE tms_approval_tasks SET status='Approved',decision_note=?,decided_at=? WHERE entity_type='Sales quote' AND entity_id=? AND status='Pending'`).bind(String(input.note || "Commercial terms approved"), new Date().toISOString(), quoteId),
  ]);
  await audit(actor, "Approved", "Sales quote", quoteId, `Approved ${String(quote.quote_number)}`, quote, { ...quote, status: "Approved" });
}

export async function convertQuoteToIndent(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const quoteId = text(input, "id");
  const quote = await db().prepare(`SELECT * FROM tms_sales_quotes WHERE id=?`).bind(quoteId).first<Record<string, unknown>>();
  if (!quote || quote.status !== "Approved" || quote.converted_indent_id) throw new Error("Only an approved unconverted quote can become an indent");
  const result = await createTmsIndent({
    clientId: quote.client_id, clientReference: quote.quote_number, origin: quote.origin, destination: quote.destination,
    vehicleType: quote.vehicle_type, material: quote.material, weightTonnes: input.weightTonnes || 0,
    vehiclesRequired: input.vehiclesRequired || 1, sellRate: quote.quoted_rate, reportingAt: text(input, "reportingAt"),
    priority: input.priority || "Normal", owner: input.owner || "Placement Desk", instructions: quote.notes,
  });
  await db().prepare(`UPDATE tms_sales_quotes SET status='Converted',converted_indent_id=? WHERE id=?`).bind(result.id, quoteId).run();
  await audit(String(input.actor || "Sales Desk"), "Converted", "Sales quote", quoteId, `Converted quote to ${result.indentNumber}`);
  return result;
}

export async function createVendorRfq(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const rfqId = id("RFQ");
  const rfqNumber = `SL-RFQ-${Date.now().toString().slice(-7)}`;
  const indentId = text(input, "indentId");
  const existing = await db().prepare(`SELECT id FROM tms_vendor_rfqs WHERE indent_id=? AND status='Open'`).bind(indentId).first();
  if (existing) throw new Error("An open RFQ already exists for this indent");
  await db().prepare(`INSERT INTO tms_vendor_rfqs(id,rfq_number,indent_id,branch_id,closes_at,target_rate,invited_supplier_ids,status,created_by) VALUES (?,?,?,?,?,?,?,?,?)`)
    .bind(rfqId, rfqNumber, indentId, text(input, "branchId"), text(input, "closesAt"), amount(input.targetRate || 0, "targetRate", true), String(input.invitedSupplierIds || ""), "Open", String(input.createdBy || "Procurement Desk")).run();
  await audit(String(input.createdBy || "Procurement Desk"), "Created", "Vendor RFQ", rfqId, `Opened ${rfqNumber}`);
  return { id: rfqId, rfqNumber };
}

export async function addVendorBid(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const rfqId = text(input, "rfqId");
  const rfq = await db().prepare(`SELECT id FROM tms_vendor_rfqs WHERE id=? AND status='Open'`).bind(rfqId).first();
  if (!rfq) throw new Error("Open RFQ not found");
  const bidId = id("VBID");
  await db().prepare(`INSERT INTO tms_vendor_bids(id,rfq_id,supplier_id,vehicle_id,amount,advance_requested,reporting_at,status,source_channel,note) VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .bind(bidId, rfqId, text(input, "supplierId"), String(input.vehicleId || ""), amount(input.amount, "amount"), amount(input.advanceRequested || 0, "advanceRequested", true), text(input, "reportingAt"), "Submitted", String(input.sourceChannel || "Phone"), String(input.note || "")).run();
  await audit(String(input.actor || "Procurement Desk"), "Received", "Vendor bid", bidId, `Recorded vendor bid for ${rfqId}`);
  return { id: bidId };
}

export async function decideApproval(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const taskId = text(input, "id");
  const decision = text(input, "decision");
  if (!["Approved", "Rejected"].includes(decision)) throw new Error("decision must be Approved or Rejected");
  const task = await db().prepare(`SELECT * FROM tms_approval_tasks WHERE id=? AND status='Pending'`).bind(taskId).first<Record<string, unknown>>();
  if (!task) throw new Error("Pending approval task not found");
  await db().prepare(`UPDATE tms_approval_tasks SET status=?,decision_note=?,decided_at=? WHERE id=?`).bind(decision, String(input.note || ""), new Date().toISOString(), taskId).run();
  await audit(String(input.actor || task.approver_role), decision, String(task.entity_type), String(task.entity_id), `${decision} ${String(task.approval_type)}`);
}

export async function awardVendorBid(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const bidId = text(input, "id");
  const bid = await db().prepare(`SELECT b.*,r.indent_id,r.branch_id,r.target_rate,r.status AS rfq_status FROM tms_vendor_bids b JOIN tms_vendor_rfqs r ON r.id=b.rfq_id WHERE b.id=?`).bind(bidId).first<Record<string, unknown>>();
  if (!bid || bid.rfq_status !== "Open" || bid.status !== "Submitted") throw new Error("Open submitted bid not found");
  if (!bid.vehicle_id) throw new Error("Assign an available vehicle to the bid before award");
  if (Number(bid.target_rate) > 0 && Number(bid.amount) > Number(bid.target_rate)) {
    const approval = await db().prepare(`SELECT status FROM tms_approval_tasks WHERE entity_type='Vendor bid' AND entity_id=? ORDER BY created_at DESC LIMIT 1`).bind(bidId).first<{ status: string }>();
    if (approval?.status !== "Approved") {
      if (!approval) await db().prepare(`INSERT INTO tms_approval_tasks(id,entity_type,entity_id,approval_type,requested_amount,status,requested_by,approver_role) VALUES (?,?,?,?,?,?,?,?)`).bind(id("APR"), "Vendor bid", bidId, "Above-target rate", Number(bid.amount), "Pending", String(input.actor || "Procurement Desk"), "Operations Manager").run();
      throw new Error("Above-target bid requires Operations Manager approval");
    }
  }
  const placement = await placeTmsVehicle({ indentId: bid.indent_id, supplierId: bid.supplier_id, vehicleId: bid.vehicle_id, buyRate: bid.amount, advanceAmount: bid.advance_requested, eta: bid.reporting_at, sourceType: "Vendor RFQ", confirmationNote: bid.note, createdBy: input.actor || "Procurement Desk" });
  await assignTripContext({ tripId: placement.tripId, branchId: bid.branch_id, assignmentSource: "Vendor RFQ award", actor: input.actor || "Procurement Desk" });
  await db().batch([
    db().prepare(`UPDATE tms_vendor_bids SET status=CASE WHEN id=? THEN 'Awarded' ELSE 'Not selected' END WHERE rfq_id=?`).bind(bidId, String(bid.rfq_id)),
    db().prepare(`UPDATE tms_vendor_rfqs SET status='Awarded',awarded_bid_id=? WHERE id=?`).bind(bidId, String(bid.rfq_id)),
  ]);
  await audit(String(input.actor || "Procurement Desk"), "Awarded", "Vendor bid", bidId, `Award created trip ${placement.tripNumber}`);
  return placement;
}

export async function issueLrDocument(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const branch = await db().prepare(`SELECT * FROM tms_branches WHERE id=?`).bind(text(input, "branchId")).first<Record<string, unknown>>();
  if (!branch) throw new Error("Branch not found");
  const tripId = text(input, "tripId");
  const trip = await db().prepare(`SELECT t.id,i.material FROM tms_trips t JOIN tms_indents i ON i.id=t.indent_id WHERE t.id=?`).bind(tripId).first<Record<string, unknown>>();
  if (!trip) throw new Error("Trip not found");
  const lrId = id("LR");
  const lrNumber = `${String(branch.lr_prefix)}/LR/${Date.now().toString().slice(-7)}`;
  await db().batch([
    db().prepare(`INSERT INTO tms_lr_documents(id,lr_number,trip_id,branch_id,consignor,consignee,goods_description,packages,actual_weight,charged_weight,invoice_number,eway_bill_number,eway_valid_until,risk_type,status,issued_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(lrId, lrNumber, tripId, String(branch.id), text(input, "consignor"), text(input, "consignee"), String(input.goodsDescription || trip.material), amount(input.packages || 1, "packages"), amount(input.actualWeight || 0, "actualWeight", true), amount(input.chargedWeight || 0, "chargedWeight", true), String(input.invoiceNumber || ""), String(input.ewayBillNumber || ""), String(input.ewayValidUntil || ""), String(input.riskType || "Owner risk"), "Issued", String(input.issuedBy || "Operations")),
    db().prepare(`INSERT INTO tms_documents(id,entity_type,entity_id,document_type,document_number,file_name,valid_until,status,verified_by) VALUES (?,?,?,?,?,?,?,?,?)`).bind(id("DOC"), "Trip", tripId, "LR", lrNumber, `${lrNumber.replace(/\//g, "-")}.pdf`, "", "Verified", String(input.issuedBy || "Operations")),
  ]);
  if (input.ewayBillNumber) await db().prepare(`INSERT INTO tms_integration_jobs(id,integration,job_type,entity_type,entity_id,status,payload_json) VALUES (?,?,?,?,?,?,?)`).bind(id("JOB"), "E-Way Bill", "Validate", "LR", lrId, "Queued", JSON.stringify({ ewayBillNumber: input.ewayBillNumber })).run();
  await audit(String(input.issuedBy || "Operations"), "Issued", "LR", lrId, `Issued ${lrNumber}`);
  return { id: lrId, lrNumber };
}

export async function registerUploadedFile(input: { entityType: string; entityId: string; documentType: string; documentNumber: string; fileName: string; contentType: string; sizeBytes: number; storageKey: string; uploadedBy: string }) {
  await ensureTmsEnterpriseData();
  const documentId = id("DOC");
  const assetId = id("FILE");
  await db().batch([
    db().prepare(`INSERT INTO tms_documents(id,entity_type,entity_id,document_type,document_number,file_name,valid_until,status,verified_by) VALUES (?,?,?,?,?,?,?,?,?)`).bind(documentId, input.entityType, input.entityId, input.documentType, input.documentNumber, input.fileName, "", "Pending verification", ""),
    db().prepare(`INSERT INTO tms_file_assets(id,document_id,storage_key,file_name,content_type,size_bytes,uploaded_by) VALUES (?,?,?,?,?,?,?)`).bind(assetId, documentId, input.storageKey, input.fileName, input.contentType, input.sizeBytes, input.uploadedBy),
  ]);
  await audit(input.uploadedBy, "Uploaded", "Document", documentId, `Uploaded ${input.documentType} file`);
  return { documentId, assetId };
}

export async function getUploadedFile(assetId: string) {
  await ensureTmsEnterpriseData();
  return db().prepare(`SELECT * FROM tms_file_assets WHERE id=?`).bind(assetId).first<Record<string, unknown>>();
}

export async function recordTrackingPing(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const tripId = text(input, "tripId");
  const speed = amount(input.speedKph || 0, "speedKph", true);
  const pingId = id("PING");
  const location = String(input.locationText || "");
  const statements = [
    db().prepare(`INSERT INTO tms_tracking_pings(id,trip_id,source,latitude,longitude,location_text,speed_kph,heading,event_at) VALUES (?,?,?,?,?,?,?,?,?)`).bind(pingId, tripId, String(input.source || "GPS"), text(input, "latitude"), text(input, "longitude"), location, speed, amount(input.heading || 0, "heading", true), String(input.eventAt || new Date().toISOString())),
    db().prepare(`UPDATE tms_trips SET last_location=?,tracking_status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(location, speed > 0 ? "Live - moving" : "Live - stopped", tripId),
  ];
  const alertType = speed > 80 ? "Overspeed" : speed === 0 ? "Stoppage" : "";
  if (alertType) {
    const open = await db().prepare(`SELECT id FROM tms_alerts WHERE trip_id=? AND alert_type=? AND status!='Resolved' LIMIT 1`).bind(tripId, alertType).first();
    if (!open) statements.push(db().prepare(`INSERT INTO tms_alerts(id,trip_id,alert_type,severity,summary,status,owner) VALUES (?,?,?,?,?,?,?)`).bind(id("ALT"), tripId, alertType, speed > 80 ? "High" : "Medium", speed > 80 ? `Vehicle speed ${speed} km/h` : "Vehicle reported stopped", "Open", "Control Tower"));
  }
  await db().batch(statements);
  return { id: pingId };
}

export async function updateTmsAlert(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const alertId = text(input, "id");
  const status = text(input, "status");
  if (!["Acknowledged", "Resolved"].includes(status)) throw new Error("Invalid alert status");
  await db().prepare(`UPDATE tms_alerts SET status=?,acknowledged_at=CASE WHEN ?='Acknowledged' THEN ? ELSE acknowledged_at END,resolved_at=CASE WHEN ?='Resolved' THEN ? ELSE resolved_at END WHERE id=?`)
    .bind(status, status, new Date().toISOString(), status, new Date().toISOString(), alertId).run();
  await audit(String(input.actor || "Control Tower"), status, "Alert", alertId, `${status} tracking alert`);
}

export async function createDriver(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const driverId = id("DRV");
  await db().prepare(`INSERT INTO tms_drivers(id,name,phone,licence_number,licence_valid_until,supplier_id,bank_status,kyc_status,rating,status) VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .bind(driverId, text(input, "name"), text(input, "phone"), text(input, "licenceNumber").toUpperCase(), text(input, "licenceValidUntil"), text(input, "supplierId"), String(input.bankStatus || "Pending"), String(input.kycStatus || "Pending"), 0, "Active").run();
  await audit(String(input.actor || "Fleet Desk"), "Created", "Driver", driverId, `Registered driver ${String(input.name)}`);
  return { id: driverId };
}

export async function addFleetCost(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const costId = id("FC");
  const tripId = text(input, "tripId");
  const costAmount = amount(input.amount, "amount");
  await db().batch([
    db().prepare(`INSERT INTO tms_fleet_costs(id,trip_id,vehicle_id,cost_type,quantity,amount,odometer_km,vendor_name,reference,status,occurred_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(costId, tripId, text(input, "vehicleId"), text(input, "costType"), String(input.quantity || ""), costAmount, amount(input.odometerKm || 0, "odometerKm", true), String(input.vendorName || ""), String(input.reference || ""), "Recorded", String(input.occurredAt || new Date().toISOString())),
    db().prepare(`UPDATE tms_trips SET total_expenses=total_expenses+?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(costAmount, tripId),
  ]);
  await audit(String(input.actor || "Fleet Desk"), "Recorded", "Fleet cost", costId, `${String(input.costType)} ${costAmount}`);
  return { id: costId };
}

export async function createLtlConsignment(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const consignmentId = id("LTL");
  const number = `SL-CN-${Date.now().toString().slice(-7)}`;
  await db().prepare(`INSERT INTO tms_ltl_consignments(id,consignment_number,client_id,origin,destination,packages,weight_kg,volume_cft,freight_amount,trip_id,status) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(consignmentId, number, text(input, "clientId"), text(input, "origin"), text(input, "destination"), amount(input.packages, "packages"), amount(input.weightKg, "weightKg"), amount(input.volumeCft || 0, "volumeCft", true), amount(input.freightAmount, "freightAmount"), String(input.tripId || ""), "Booked").run();
  await audit(String(input.actor || "LTL Desk"), "Booked", "LTL consignment", consignmentId, `Booked ${number}`);
  return { id: consignmentId, consignmentNumber: number };
}

export async function createEximJob(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const jobId = id("EXIM");
  const number = `SL-EXIM-${Date.now().toString().slice(-7)}`;
  await db().prepare(`INSERT INTO tms_exim_jobs(id,job_number,client_id,trip_id,movement_type,container_number,container_size,seal_number,shipping_line,port_cfs,free_days,return_by,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(jobId, number, text(input, "clientId"), String(input.tripId || ""), text(input, "movementType"), text(input, "containerNumber").toUpperCase(), text(input, "containerSize"), String(input.sealNumber || ""), String(input.shippingLine || ""), text(input, "portCfs"), amount(input.freeDays || 0, "freeDays", true), String(input.returnBy || ""), "Open").run();
  await audit(String(input.actor || "EXIM Desk"), "Created", "EXIM job", jobId, `Created ${number}`);
  return { id: jobId, jobNumber: number };
}

export async function queueIntegrationJob(input: Record<string, unknown>) {
  await ensureTmsEnterpriseData();
  const jobId = id("JOB");
  await db().prepare(`INSERT INTO tms_integration_jobs(id,integration,job_type,entity_type,entity_id,status,payload_json) VALUES (?,?,?,?,?,?,?)`)
    .bind(jobId, text(input, "integration"), text(input, "jobType"), text(input, "entityType"), text(input, "entityId"), "Queued", JSON.stringify(input.payload || {})).run();
  await audit(String(input.actor || "System"), "Queued", "Integration job", jobId, `Queued ${String(input.integration)} ${String(input.jobType)}`);
  return { id: jobId };
}
