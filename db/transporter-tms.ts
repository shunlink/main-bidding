import { env } from "./cloudflare-env";

export const tripMilestones = [
  "Vehicle assigned",
  "Reported at origin",
  "Loading",
  "Dispatched",
  "In transit",
  "At destination",
  "Delivered",
] as const;

const supplierTypes = new Set(["Direct owner", "Market broker", "Fleet vendor"]);
const exceptionSeverities = new Set(["Low", "Medium", "High", "Critical"]);

function binding() {
  if (!env.DB) throw new Error("Cloudflare D1 binding DB is unavailable");
  return env.DB;
}

function recordId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

function requiredText(input: Record<string, unknown>, key: string) {
  const value = String(input[key] ?? "").trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function positiveNumber(value: unknown, label: string, maximum = 100_000_000) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > maximum) throw new Error(`${label} must be a valid positive number`);
  return Math.round(amount);
}

function nonNegativeNumber(value: unknown, label: string, maximum = 100_000_000) {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount < 0 || amount > maximum) throw new Error(`${label} must be a valid non-negative number`);
  return Math.round(amount);
}

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS tms_clients (id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, gstin TEXT NOT NULL DEFAULT '', contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', credit_days INTEGER NOT NULL DEFAULT 30, status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_client_locations (id TEXT PRIMARY KEY, client_id TEXT NOT NULL, name TEXT NOT NULL, location_type TEXT NOT NULL DEFAULT 'Plant', city TEXT NOT NULL, state TEXT NOT NULL DEFAULT '', pincode TEXT NOT NULL DEFAULT '', contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS tms_client_contracts (id TEXT PRIMARY KEY, client_id TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, vehicle_type TEXT NOT NULL, sell_rate INTEGER NOT NULL, detention_rate INTEGER NOT NULL DEFAULT 0, transit_hours INTEGER NOT NULL DEFAULT 24, valid_from TEXT NOT NULL, valid_to TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Active')`,
  `CREATE TABLE IF NOT EXISTS tms_suppliers (id TEXT PRIMARY KEY, name TEXT NOT NULL, supplier_type TEXT NOT NULL, contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', pan TEXT NOT NULL DEFAULT '', gstin TEXT NOT NULL DEFAULT '', bank_status TEXT NOT NULL DEFAULT 'Pending', kyc_status TEXT NOT NULL DEFAULT 'Pending', rating INTEGER NOT NULL DEFAULT 0, on_time_rate INTEGER NOT NULL DEFAULT 0, active_vehicles INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_vehicles (id TEXT PRIMARY KEY, registration_number TEXT NOT NULL UNIQUE, supplier_id TEXT NOT NULL, owner_name TEXT NOT NULL, owner_phone TEXT NOT NULL, vehicle_type TEXT NOT NULL, capacity_tonnes INTEGER NOT NULL DEFAULT 0, current_city TEXT NOT NULL DEFAULT '', availability TEXT NOT NULL DEFAULT 'Available', document_status TEXT NOT NULL DEFAULT 'Pending', driver_name TEXT NOT NULL DEFAULT '', driver_phone TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_indents (id TEXT PRIMARY KEY, indent_number TEXT NOT NULL UNIQUE, client_id TEXT NOT NULL, client_reference TEXT NOT NULL DEFAULT '', origin TEXT NOT NULL, destination TEXT NOT NULL, vehicle_type TEXT NOT NULL, material TEXT NOT NULL, weight_tonnes INTEGER NOT NULL DEFAULT 0, vehicles_required INTEGER NOT NULL DEFAULT 1, vehicles_placed INTEGER NOT NULL DEFAULT 0, sell_rate INTEGER NOT NULL, reporting_at TEXT NOT NULL, placement_eta_hours INTEGER NOT NULL DEFAULT 4, priority TEXT NOT NULL DEFAULT 'Normal', status TEXT NOT NULL DEFAULT 'Sourcing', owner TEXT NOT NULL DEFAULT 'Placement Desk', instructions TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_placements (id TEXT PRIMARY KEY, indent_id TEXT NOT NULL, supplier_id TEXT NOT NULL, vehicle_id TEXT NOT NULL, buy_rate INTEGER NOT NULL, advance_amount INTEGER NOT NULL DEFAULT 0, source_type TEXT NOT NULL DEFAULT 'Market', status TEXT NOT NULL DEFAULT 'Confirmed', confirmation_note TEXT NOT NULL DEFAULT '', placed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_trips (id TEXT PRIMARY KEY, trip_number TEXT NOT NULL UNIQUE, placement_id TEXT NOT NULL UNIQUE, indent_id TEXT NOT NULL, client_id TEXT NOT NULL, supplier_id TEXT NOT NULL, vehicle_id TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Vehicle assigned', milestone_index INTEGER NOT NULL DEFAULT 0, eta TEXT NOT NULL, tracking_status TEXT NOT NULL DEFAULT 'Awaiting driver consent', pod_status TEXT NOT NULL DEFAULT 'Pending', client_amount INTEGER NOT NULL, supplier_amount INTEGER NOT NULL, total_expenses INTEGER NOT NULL DEFAULT 0, last_location TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_trip_events (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, event_type TEXT NOT NULL, status TEXT NOT NULL, location TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', occurred_at TEXT NOT NULL, created_by TEXT NOT NULL DEFAULT 'System')`,
  `CREATE TABLE IF NOT EXISTS tms_documents (id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, document_type TEXT NOT NULL, document_number TEXT NOT NULL DEFAULT '', file_name TEXT NOT NULL DEFAULT '', valid_until TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending', verified_by TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_exceptions (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, category TEXT NOT NULL, severity TEXT NOT NULL DEFAULT 'Medium', summary TEXT NOT NULL, owner TEXT NOT NULL DEFAULT 'Control Tower', status TEXT NOT NULL DEFAULT 'Open', due_at TEXT NOT NULL, resolution TEXT NOT NULL DEFAULT '', resolved_at TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_trip_expenses (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, expense_type TEXT NOT NULL, amount INTEGER NOT NULL, paid_to TEXT NOT NULL, payment_mode TEXT NOT NULL DEFAULT 'UPI', reference TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Recorded', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_client_invoices (id TEXT PRIMARY KEY, invoice_number TEXT NOT NULL UNIQUE, trip_id TEXT NOT NULL UNIQUE, client_id TEXT NOT NULL, taxable_amount INTEGER NOT NULL, tax_amount INTEGER NOT NULL DEFAULT 0, total_amount INTEGER NOT NULL, invoice_date TEXT NOT NULL, due_date TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Draft', received_amount INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_supplier_bills (id TEXT PRIMARY KEY, bill_number TEXT NOT NULL, trip_id TEXT NOT NULL UNIQUE, supplier_id TEXT NOT NULL, billed_amount INTEGER NOT NULL, approved_amount INTEGER NOT NULL DEFAULT 0, advance_adjusted INTEGER NOT NULL DEFAULT 0, balance_payable INTEGER NOT NULL DEFAULT 0, audit_status TEXT NOT NULL DEFAULT 'Pending audit', payment_status TEXT NOT NULL DEFAULT 'Blocked', bill_date TEXT NOT NULL, due_date TEXT NOT NULL, audit_note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS tms_payments (id TEXT PRIMARY KEY, direction TEXT NOT NULL, counterparty_type TEXT NOT NULL, counterparty_id TEXT NOT NULL, trip_id TEXT NOT NULL DEFAULT '', amount INTEGER NOT NULL, payment_mode TEXT NOT NULL, reference TEXT NOT NULL, paid_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Completed', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_clients_status_name ON tms_clients(status, name)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_client_locations_client ON tms_client_locations(client_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_client_contracts_lane ON tms_client_contracts(client_id, origin, destination, vehicle_type)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_suppliers_type_status ON tms_suppliers(supplier_type, status)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_vehicles_supplier_availability ON tms_vehicles(supplier_id, availability)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_indents_status_reporting ON tms_indents(status, reporting_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_placements_indent ON tms_placements(indent_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_trips_status_updated ON tms_trips(status, updated_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_trip_events_trip_time ON tms_trip_events(trip_id, occurred_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_documents_entity ON tms_documents(entity_type, entity_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_exceptions_status_severity ON tms_exceptions(status, severity)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_trip_expenses_trip ON tms_trip_expenses(trip_id)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_client_invoices_status_due ON tms_client_invoices(status, due_date)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_supplier_bills_audit_due ON tms_supplier_bills(audit_status, due_date)`,
  `CREATE INDEX IF NOT EXISTS idx_tms_payments_direction_date ON tms_payments(direction, paid_at)`,
];

export async function ensureTransporterTmsData() {
  const db = binding();
  await db.batch(schemaStatements.map((statement) => db.prepare(statement)));
  const indentColumns = await db.prepare(`PRAGMA table_info(tms_indents)`).all<{ name: string }>();
  if (!indentColumns.results.some((column) => column.name === "placement_eta_hours")) {
    await db.prepare(`ALTER TABLE tms_indents ADD COLUMN placement_eta_hours INTEGER NOT NULL DEFAULT 4`).run();
  }
  const count = await db.prepare("SELECT COUNT(*) AS count FROM tms_clients").first<{ count: number }>();
  if ((count?.count ?? 0) > 0) return;

  const seeds = [
    `INSERT INTO tms_clients VALUES ('CLI-APEX','Apex Steel Components','APEX','27AABCA1234F1Z5','Priya Menon','9821044021','logistics@apexsteel.example',30,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_clients VALUES ('CLI-NORTH','Northstar Foods','NORTH','27AABCN7788K1Z4','Neha Sharma','9819033521','dispatch@northstar.example',21,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_clients VALUES ('CLI-MER','Meridian Appliances','MER','27AACCM6632B1Z8','Karan Shah','9930122881','logistics@meridian.example',30,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_clients VALUES ('CLI-SURYA','Suryadev Cement','SURYA','08AACCS4488M1Z1','Anita Mehta','9829011892','dispatch@suryadev.example',45,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_client_locations VALUES ('LOC-APEX-PUN','CLI-APEX','Pune Plant','Plant','Pune','Maharashtra','412220','Priya Menon','9821044021')`,
    `INSERT INTO tms_client_locations VALUES ('LOC-NORTH-BHI','CLI-NORTH','Bhiwandi DC','Warehouse','Bhiwandi','Maharashtra','421302','Receiving Desk','9820033518')`,
    `INSERT INTO tms_client_locations VALUES ('LOC-MER-NAS','CLI-MER','Nashik Plant','Plant','Nashik','Maharashtra','422010','Gate Desk','9930122009')`,
    `INSERT INTO tms_client_contracts VALUES ('CTR-APEX-01','CLI-APEX','Pune','Chennai','32 ft MXL',72000,1800,36,'2026-07-01','2027-03-31','Active')`,
    `INSERT INTO tms_client_contracts VALUES ('CTR-NORTH-01','CLI-NORTH','Bhiwandi','Jaipur','22 ft closed',56500,1500,28,'2026-06-01','2027-05-31','Active')`,
    `INSERT INTO tms_client_contracts VALUES ('CTR-MER-01','CLI-MER','Nashik','Hyderabad','Container 20 ft',48000,1600,24,'2026-04-01','2027-03-31','Active')`,
    `INSERT INTO tms_suppliers VALUES ('SUP-OMKAR','Omkar Truck Owner','Direct owner','Omkar Patil','9822201188','','ABCPP3321R','','Verified','Verified',47,94,2,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_suppliers VALUES ('SUP-SPEED','Speedway Vehicle Brokers','Market broker','Rizwan Sheikh','9892211044','speedway@example.com','AAKFS8821Q','27AAKFS8821Q1Z7','Verified','Verified',44,89,7,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_suppliers VALUES ('SUP-WEST','Western Cargo Fleet','Fleet vendor','Mahesh Shah','9824011774','ops@western.example','AACFW6621K','24AACFW6621K1Z8','Verified','Verified',48,96,18,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_suppliers VALUES ('SUP-RAJ','Rajasthan Freight Broker','Market broker','Vikas Sharma','9829012207','','AZQPS4477L','','Verified','Pending',39,82,4,'Active',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vehicles VALUES ('VEH-MH4581','MH12AB4581','SUP-OMKAR','Omkar Patil','9822201188','32 ft MXL',18,'Pune','Engaged','Verified','Sanjay Jadhav','9975012844',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vehicles VALUES ('VEH-MH9012','MH04JK9012','SUP-SPEED','Ramesh Yadav','9769122208','22 ft closed',14,'Bhiwandi','Engaged','Verified','Iqbal Khan','9867018842',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vehicles VALUES ('VEH-GJ7732','GJ01MN7732','SUP-WEST','Western Cargo Fleet','9824011774','Container 20 ft',16,'Nashik','Available','Verified','Devendra Solanki','9898047812',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vehicles VALUES ('VEH-RJ2281','RJ14GH2281','SUP-RAJ','Gopal Singh','9782819200','Open 14 tyre',26,'Jaipur','Available','Expiring soon','Gopal Singh','9782819200',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_vehicles VALUES ('VEH-MH7724','MH14KL7724','SUP-SPEED','Anil More','9822084271','32 ft MXL',18,'Pune','Available','Verified','Anil More','9822084271',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-SUP-OMKAR-PAN','Supplier','SUP-OMKAR','PAN','ABCPP3321R','omkar-pan.pdf','','Verified','Admin',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-SUP-SPEED-GST','Supplier','SUP-SPEED','GSTIN','27AAKFS8821Q1Z7','speedway-gst.pdf','','Verified','Admin',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-MH4581-RC','Vehicle','VEH-MH4581','RC','MH12AB4581','mh12ab4581-rc.pdf','2034-05-12','Verified','Admin',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-MH4581-INS','Vehicle','VEH-MH4581','Insurance','POL-MH-77821','mh12ab4581-insurance.pdf','2027-04-18','Verified','Admin',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-RJ2281-INS','Vehicle','VEH-RJ2281','Insurance','POL-RJ-8821','rj14gh2281-insurance.pdf','2026-09-08','Expiring soon','Admin',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_indents VALUES ('IND-2408','SL-IND-2408','CLI-APEX','PO-APX-8892','Pune','Chennai','32 ft MXL','Steel components',18,2,1,72000,'2026-09-01T16:00',4,'Urgent','Part placed','Arjun K.','Top loading; tarpaulin mandatory','2026-08-31 09:25:00')`,
    `INSERT INTO tms_indents VALUES ('IND-2406','SL-IND-2406','CLI-NORTH','SO-NSF-2208','Bhiwandi','Jaipur','22 ft closed','Packaged foods',12,1,1,56500,'2026-09-01T18:00',4,'High','Placed','Sahil J.','Food grade clean body','2026-08-31 11:10:00')`,
    `INSERT INTO tms_indents VALUES ('IND-2403','SL-IND-2403','CLI-MER','MER-REQ-119','Nashik','Hyderabad','Container 20 ft','Appliances',8,1,0,48000,'2026-09-02T10:00',6,'Normal','Sourcing','Arjun K.','Handle with care','2026-09-01 08:00:00')`,
    `INSERT INTO tms_indents VALUES ('IND-2395','SL-IND-2395','CLI-SURYA','SC-7821','Jaipur','Mumbai','Open 14 tyre','Cement bags',26,1,0,79000,'2026-09-02T09:00',3,'Normal','Sourcing','Riya M.','Tarpaulin mandatory','2026-09-01 08:30:00')`,
    `INSERT INTO tms_placements VALUES ('PLC-8898','IND-2408','SUP-OMKAR','VEH-MH4581',65200,20000,'Direct owner','Confirmed','Owner confirmation received on WhatsApp','2026-08-31 12:00:00')`,
    `INSERT INTO tms_placements VALUES ('PLC-8895','IND-2406','SUP-SPEED','VEH-MH9012',51000,15000,'Market broker','Confirmed','Broker confirmed driver and vehicle','2026-08-31 13:15:00')`,
    `INSERT INTO tms_trips VALUES ('TRP-8898','SL-TRP-8898','PLC-8898','IND-2408','CLI-APEX','SUP-OMKAR','VEH-MH4581','Pune','Chennai','In transit',4,'2026-09-02T07:30','Live - moving','Pending',72000,65200,1200,'Solapur','2026-09-01 10:30:00')`,
    `INSERT INTO tms_trips VALUES ('TRP-8895','SL-TRP-8895','PLC-8895','IND-2406','CLI-NORTH','SUP-SPEED','VEH-MH9012','Bhiwandi','Jaipur','At destination',5,'2026-09-01T10:15','Stopped at consignee','Pending',56500,51000,0,'Jaipur','2026-09-01 10:12:00')`,
    `INSERT INTO tms_trip_events VALUES ('EVT-8898-1','TRP-8898','Placement','Vehicle assigned','Pune','Direct owner vehicle placed','2026-08-31T12:00:00','Arjun K.')`,
    `INSERT INTO tms_trip_events VALUES ('EVT-8898-2','TRP-8898','Milestone','Dispatched','Pune','LR issued and vehicle released from plant','2026-08-31T18:45:00','Sahil J.')`,
    `INSERT INTO tms_trip_events VALUES ('EVT-8898-3','TRP-8898','Tracking','In transit','Solapur','Vehicle moving normally','2026-09-01T10:30:00','System')`,
    `INSERT INTO tms_trip_events VALUES ('EVT-8895-1','TRP-8895','Placement','Vehicle assigned','Bhiwandi','Market broker placement confirmed','2026-08-31T13:15:00','Sahil J.')`,
    `INSERT INTO tms_trip_events VALUES ('EVT-8895-2','TRP-8895','Exception','At destination','Jaipur','Waiting for unloading bay','2026-09-01T10:12:00','Control Tower')`,
    `INSERT INTO tms_documents VALUES ('DOC-8898-LR','Trip','TRP-8898','LR','SL-LR-8898','lr-8898.pdf','','Verified','Operations',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_documents VALUES ('DOC-8898-EWB','Trip','TRP-8898','E-Way Bill','481900772118','eway-8898.pdf','2026-09-03','Verified','Operations',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_exceptions VALUES ('EXC-301','TRP-8895','Detention','High','Vehicle waiting at consignee for more than four hours','Riya M.','Open','2026-09-01T14:00:00','','',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_trip_expenses VALUES ('EXP-501','TRP-8898','Driver allowance',1200,'Sanjay Jadhav','UPI','UPI-882190','Recorded','2026-08-31 18:20:00')`,
    `INSERT INTO tms_payments VALUES ('PAY-ADV-8898','Outbound','Supplier','SUP-OMKAR','TRP-8898',20000,'UPI','ADV-8898','2026-08-31','Completed',CURRENT_TIMESTAMP)`,
    `INSERT INTO tms_payments VALUES ('PAY-ADV-8895','Outbound','Supplier','SUP-SPEED','TRP-8895',15000,'Bank transfer','ADV-8895','2026-08-31','Completed',CURRENT_TIMESTAMP)`,
  ];
  await db.batch(seeds.map((statement) => db.prepare(statement)));
}

export async function getTransporterTmsState() {
  await ensureTransporterTmsData();
  const db = binding();
  const [clients, locations, contracts, suppliers, vehicles, indents, placements, trips, events, documents, exceptions, expenses, clientInvoices, supplierBills, payments] = await Promise.all([
    db.prepare(`SELECT * FROM tms_clients ORDER BY status, name`).all(),
    db.prepare(`SELECT l.*, c.name AS client_name FROM tms_client_locations l JOIN tms_clients c ON c.id=l.client_id ORDER BY c.name, l.name`).all(),
    db.prepare(`SELECT c.*, x.name AS client_name FROM tms_client_contracts c JOIN tms_clients x ON x.id=c.client_id ORDER BY c.valid_to`).all(),
    db.prepare(`SELECT * FROM tms_suppliers ORDER BY CASE supplier_type WHEN 'Direct owner' THEN 0 WHEN 'Market broker' THEN 1 ELSE 2 END, name`).all(),
    db.prepare(`SELECT v.*, s.name AS supplier_name, s.supplier_type, s.kyc_status FROM tms_vehicles v JOIN tms_suppliers s ON s.id=v.supplier_id ORDER BY v.availability DESC, v.registration_number`).all(),
    db.prepare(`SELECT i.*, c.name AS client_name, c.credit_days,strftime('%Y-%m-%dT%H:%M:%SZ',datetime(i.created_at,'+' || i.placement_eta_hours || ' hours')) AS placement_deadline_at FROM tms_indents i JOIN tms_clients c ON c.id=i.client_id ORDER BY i.reporting_at, i.created_at DESC`).all(),
    db.prepare(`SELECT p.*, s.name AS supplier_name, s.supplier_type, v.registration_number, v.driver_name, v.driver_phone FROM tms_placements p JOIN tms_suppliers s ON s.id=p.supplier_id JOIN tms_vehicles v ON v.id=p.vehicle_id ORDER BY p.placed_at DESC`).all(),
    db.prepare(`SELECT t.*, i.indent_number, i.client_reference, i.material, i.vehicle_type, c.name AS client_name, s.name AS supplier_name, s.supplier_type, v.registration_number, v.driver_name, v.driver_phone FROM tms_trips t JOIN tms_indents i ON i.id=t.indent_id JOIN tms_clients c ON c.id=t.client_id JOIN tms_suppliers s ON s.id=t.supplier_id JOIN tms_vehicles v ON v.id=t.vehicle_id ORDER BY t.updated_at DESC`).all(),
    db.prepare(`SELECT * FROM tms_trip_events ORDER BY occurred_at DESC`).all(),
    db.prepare(`SELECT * FROM tms_documents ORDER BY created_at DESC`).all(),
    db.prepare(`SELECT e.*, t.trip_number, t.origin, t.destination FROM tms_exceptions e JOIN tms_trips t ON t.id=e.trip_id ORDER BY CASE e.severity WHEN 'Critical' THEN 0 WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END, e.due_at`).all(),
    db.prepare(`SELECT * FROM tms_trip_expenses ORDER BY created_at DESC`).all(),
    db.prepare(`SELECT i.*, c.name AS client_name, t.trip_number FROM tms_client_invoices i JOIN tms_clients c ON c.id=i.client_id JOIN tms_trips t ON t.id=i.trip_id ORDER BY i.due_date`).all(),
    db.prepare(`SELECT b.*, s.name AS supplier_name, t.trip_number FROM tms_supplier_bills b JOIN tms_suppliers s ON s.id=b.supplier_id JOIN tms_trips t ON t.id=b.trip_id ORDER BY b.due_date`).all(),
    db.prepare(`SELECT * FROM tms_payments ORDER BY paid_at DESC, created_at DESC`).all(),
  ]);
  return {
    clients: clients.results, locations: locations.results, contracts: contracts.results,
    suppliers: suppliers.results, vehicles: vehicles.results, indents: indents.results,
    placements: placements.results, trips: trips.results, events: events.results,
    documents: documents.results, exceptions: exceptions.results, expenses: expenses.results,
    clientInvoices: clientInvoices.results, supplierBills: supplierBills.results,
    payments: payments.results, milestones: tripMilestones,
  };
}

export async function createTmsClient(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const name = requiredText(input, "name");
  const code = requiredText(input, "code").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  const id = recordId("CLI");
  await binding().prepare(`INSERT INTO tms_clients(id,name,code,gstin,contact_name,phone,email,credit_days,status) VALUES (?,?,?,?,?,?,?,?,?)`)
    .bind(id, name, code, String(input.gstin || ""), String(input.contactName || ""), String(input.phone || ""), String(input.email || ""), nonNegativeNumber(input.creditDays || 30, "creditDays", 365), "Active").run();
  return { id };
}

export async function createTmsSupplier(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const supplierType = requiredText(input, "supplierType");
  if (!supplierTypes.has(supplierType)) throw new Error("supplierType must be Direct owner, Market broker or Fleet vendor");
  const id = recordId("SUP");
  await binding().prepare(`INSERT INTO tms_suppliers(id,name,supplier_type,contact_name,phone,email,pan,gstin,bank_status,kyc_status,rating,on_time_rate,active_vehicles,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, requiredText(input, "name"), supplierType, String(input.contactName || ""), requiredText(input, "phone"), String(input.email || ""), String(input.pan || "").toUpperCase(), String(input.gstin || "").toUpperCase(), String(input.bankStatus || "Pending"), String(input.kycStatus || "Pending"), 0, 0, 0, "Active").run();
  return { id };
}

export async function createTmsVehicle(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const supplierId = requiredText(input, "supplierId");
  const supplier = await binding().prepare(`SELECT id FROM tms_suppliers WHERE id=? AND status='Active'`).bind(supplierId).first();
  if (!supplier) throw new Error("Active supplier not found");
  const id = recordId("VEH");
  const registrationNumber = requiredText(input, "registrationNumber").toUpperCase().replace(/\s+/g, "");
  await binding().batch([
    binding().prepare(`INSERT INTO tms_vehicles(id,registration_number,supplier_id,owner_name,owner_phone,vehicle_type,capacity_tonnes,current_city,availability,document_status,driver_name,driver_phone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id, registrationNumber, supplierId, requiredText(input, "ownerName"), requiredText(input, "ownerPhone"), requiredText(input, "vehicleType"), nonNegativeNumber(input.capacityTonnes || 0, "capacityTonnes", 100), String(input.currentCity || ""), "Available", String(input.documentStatus || "Pending"), String(input.driverName || ""), String(input.driverPhone || "")),
    binding().prepare(`UPDATE tms_suppliers SET active_vehicles=active_vehicles+1 WHERE id=?`).bind(supplierId),
  ]);
  return { id };
}

export async function createTmsIndent(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const clientId = requiredText(input, "clientId");
  const client = await binding().prepare(`SELECT id FROM tms_clients WHERE id=? AND status='Active'`).bind(clientId).first();
  if (!client) throw new Error("Active client not found");
  const id = recordId("IND");
  const indentNumber = `SL-IND-${Date.now().toString().slice(-6)}`;
  await binding().prepare(`INSERT INTO tms_indents(id,indent_number,client_id,client_reference,origin,destination,vehicle_type,material,weight_tonnes,vehicles_required,vehicles_placed,sell_rate,reporting_at,placement_eta_hours,priority,status,owner,instructions) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, indentNumber, clientId, String(input.clientReference || ""), requiredText(input, "origin"), requiredText(input, "destination"), requiredText(input, "vehicleType"), requiredText(input, "material"), nonNegativeNumber(input.weightTonnes || 0, "weightTonnes", 1000), positiveNumber(input.vehiclesRequired || 1, "vehiclesRequired", 100), 0, positiveNumber(input.sellRate, "sellRate"), requiredText(input, "reportingAt"), positiveNumber(input.placementEtaHours || 4, "placementEtaHours", 168), String(input.priority || "Normal"), "Sourcing", String(input.owner || "Placement Desk"), String(input.instructions || "")).run();
  return { id, indentNumber };
}

export async function placeTmsVehicle(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const db = binding();
  const indentId = requiredText(input, "indentId");
  const supplierId = requiredText(input, "supplierId");
  const vehicleId = requiredText(input, "vehicleId");
  const [indent, supplier, vehicle] = await Promise.all([
    db.prepare(`SELECT * FROM tms_indents WHERE id=?`).bind(indentId).first<Record<string, unknown>>(),
    db.prepare(`SELECT * FROM tms_suppliers WHERE id=?`).bind(supplierId).first<Record<string, unknown>>(),
    db.prepare(`SELECT * FROM tms_vehicles WHERE id=? AND supplier_id=?`).bind(vehicleId, supplierId).first<Record<string, unknown>>(),
  ]);
  if (!indent || ["Completed", "Cancelled"].includes(String(indent.status))) throw new Error("Open indent not found");
  if (Number(indent.vehicles_placed) >= Number(indent.vehicles_required)) throw new Error("All required vehicles are already placed");
  if (!supplier || supplier.status !== "Active") throw new Error("Active supplier not found");
  if (supplier.kyc_status !== "Verified") throw new Error("Supplier KYC must be verified before placement");
  if (!vehicle || vehicle.availability !== "Available") throw new Error("Selected vehicle is not available");
  if (vehicle.document_status !== "Verified") throw new Error("Vehicle documents must be verified before placement");
  const buyRate = positiveNumber(input.buyRate, "buyRate");
  const advanceAmount = nonNegativeNumber(input.advanceAmount || 0, "advanceAmount");
  if (advanceAmount > buyRate) throw new Error("advanceAmount cannot exceed buyRate");
  const placementId = recordId("PLC");
  const tripId = recordId("TRP");
  const tripNumber = `SL-TRP-${Date.now().toString().slice(-6)}`;
  const eta = String(input.eta || new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString().slice(0, 16));
  const nextPlaced = Number(indent.vehicles_placed) + 1;
  const indentStatus = nextPlaced >= Number(indent.vehicles_required) ? "Placed" : "Part placed";
  const statements = [
    db.prepare(`INSERT INTO tms_placements(id,indent_id,supplier_id,vehicle_id,buy_rate,advance_amount,source_type,status,confirmation_note) VALUES (?,?,?,?,?,?,?,?,?)`).bind(placementId, indentId, supplierId, vehicleId, buyRate, advanceAmount, String(input.sourceType || supplier.supplier_type || "Market"), "Confirmed", String(input.confirmationNote || "")),
    db.prepare(`INSERT INTO tms_trips(id,trip_number,placement_id,indent_id,client_id,supplier_id,vehicle_id,origin,destination,status,milestone_index,eta,tracking_status,pod_status,client_amount,supplier_amount,total_expenses,last_location) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(tripId, tripNumber, placementId, indentId, String(indent.client_id), supplierId, vehicleId, String(indent.origin), String(indent.destination), tripMilestones[0], 0, eta, "Driver notified", "Pending", Number(indent.sell_rate), buyRate, 0, String(indent.origin)),
    db.prepare(`INSERT INTO tms_trip_events(id,trip_id,event_type,status,location,note,occurred_at,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), tripId, "Placement", tripMilestones[0], String(indent.origin), `Vehicle placed through ${String(supplier.supplier_type)}`, new Date().toISOString(), String(input.createdBy || "Placement Desk")),
    db.prepare(`UPDATE tms_indents SET vehicles_placed=?, status=? WHERE id=?`).bind(nextPlaced, indentStatus, indentId),
    db.prepare(`UPDATE tms_vehicles SET availability='Engaged' WHERE id=?`).bind(vehicleId),
  ];
  if (advanceAmount > 0) {
    statements.push(db.prepare(`INSERT INTO tms_payments(id,direction,counterparty_type,counterparty_id,trip_id,amount,payment_mode,reference,paid_at,status) VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(recordId("PAY"), "Outbound", "Supplier", supplierId, tripId, advanceAmount, String(input.paymentMode || "UPI"), String(input.reference || `Advance ${tripNumber}`), new Date().toISOString().slice(0, 10), "Completed"));
  }
  await db.batch(statements);
  return { placementId, tripId, tripNumber };
}

export async function advanceTmsTrip(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const db = binding();
  const tripId = requiredText(input, "tripId");
  const trip = await db.prepare(`SELECT * FROM tms_trips WHERE id=?`).bind(tripId).first<Record<string, unknown>>();
  if (!trip) throw new Error("Trip not found");
  const current = Number(trip.milestone_index);
  if (current >= tripMilestones.length - 1) throw new Error("Trip is already delivered");
  const next = current + 1;
  const status = tripMilestones[next];
  const location = String(input.location || trip.last_location || (status === "Delivered" ? trip.destination : trip.origin));
  const statements = [
    db.prepare(`UPDATE tms_trips SET status=?, milestone_index=?, last_location=?, tracking_status=?, pod_status=CASE WHEN ?='Delivered' THEN 'Awaiting upload' ELSE pod_status END, updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(status, next, location, status === "In transit" ? "Live - moving" : status, status, tripId),
    db.prepare(`INSERT INTO tms_trip_events(id,trip_id,event_type,status,location,note,occurred_at,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), tripId, "Milestone", status, location, String(input.note || `Trip moved to ${status}`), new Date().toISOString(), String(input.createdBy || "Operations")),
  ];
  if (status === "Delivered") {
    statements.push(db.prepare(`UPDATE tms_vehicles SET availability='Available', current_city=? WHERE id=?`).bind(String(trip.destination), String(trip.vehicle_id)));
    statements.push(db.prepare(`UPDATE tms_indents SET status='Completed' WHERE id=? AND vehicles_placed>=vehicles_required AND NOT EXISTS (SELECT 1 FROM tms_trips WHERE indent_id=? AND status!='Delivered')`).bind(String(trip.indent_id), String(trip.indent_id)));
  }
  await db.batch(statements);
  return { status };
}

export async function addTmsDocument(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const entityType = requiredText(input, "entityType");
  if (!["Supplier", "Vehicle", "Driver", "Trip"].includes(entityType)) throw new Error("Invalid entityType");
  const entityId = requiredText(input, "entityId");
  const documentType = requiredText(input, "documentType");
  const status = String(input.status || "Pending");
  const id = recordId("DOC");
  const statements = [binding().prepare(`INSERT INTO tms_documents(id,entity_type,entity_id,document_type,document_number,file_name,valid_until,status,verified_by) VALUES (?,?,?,?,?,?,?,?,?)`).bind(id, entityType, entityId, documentType, String(input.documentNumber || ""), String(input.fileName || ""), String(input.validUntil || ""), status, String(input.verifiedBy || ""))];
  if (entityType === "Trip" && documentType === "POD" && status === "Verified") statements.push(binding().prepare(`UPDATE tms_trips SET pod_status='Verified', updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(entityId));
  await binding().batch(statements);
  return { id };
}

export async function createTmsException(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const tripId = requiredText(input, "tripId");
  const severity = String(input.severity || "Medium");
  if (!exceptionSeverities.has(severity)) throw new Error("Invalid severity");
  const summary = requiredText(input, "summary");
  const id = recordId("EXC");
  const dueAt = String(input.dueAt || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString());
  await binding().batch([
    binding().prepare(`INSERT INTO tms_exceptions(id,trip_id,category,severity,summary,owner,status,due_at) VALUES (?,?,?,?,?,?,?,?)`).bind(id, tripId, requiredText(input, "category"), severity, summary, String(input.owner || "Control Tower"), "Open", dueAt),
    binding().prepare(`INSERT INTO tms_trip_events(id,trip_id,event_type,status,location,note,occurred_at,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), tripId, "Exception", "Open", "", summary, new Date().toISOString(), String(input.createdBy || "Control Tower")),
  ]);
  return { id };
}

export async function resolveTmsException(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const id = requiredText(input, "id");
  const resolution = requiredText(input, "resolution");
  const exception = await binding().prepare(`SELECT trip_id FROM tms_exceptions WHERE id=? AND status!='Resolved'`).bind(id).first<{ trip_id: string }>();
  if (!exception) throw new Error("Open exception not found");
  await binding().batch([
    binding().prepare(`UPDATE tms_exceptions SET status='Resolved', resolution=?, resolved_at=? WHERE id=?`).bind(resolution, new Date().toISOString(), id),
    binding().prepare(`INSERT INTO tms_trip_events(id,trip_id,event_type,status,location,note,occurred_at,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), exception.trip_id, "Exception", "Resolved", "", resolution, new Date().toISOString(), String(input.createdBy || "Control Tower")),
  ]);
}

export async function addTmsTripExpense(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const tripId = requiredText(input, "tripId");
  const amount = positiveNumber(input.amount, "amount");
  const id = recordId("EXP");
  await binding().batch([
    binding().prepare(`INSERT INTO tms_trip_expenses(id,trip_id,expense_type,amount,paid_to,payment_mode,reference,status) VALUES (?,?,?,?,?,?,?,?)`).bind(id, tripId, requiredText(input, "expenseType"), amount, requiredText(input, "paidTo"), String(input.paymentMode || "UPI"), String(input.reference || ""), "Recorded"),
    binding().prepare(`UPDATE tms_trips SET total_expenses=total_expenses+?, updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(amount, tripId),
  ]);
  return { id };
}

export async function createTmsClientInvoice(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const tripId = requiredText(input, "tripId");
  const trip = await binding().prepare(`SELECT t.*, c.credit_days FROM tms_trips t JOIN tms_clients c ON c.id=t.client_id WHERE t.id=?`).bind(tripId).first<Record<string, unknown>>();
  if (!trip) throw new Error("Trip not found");
  if (trip.pod_status !== "Verified") throw new Error("Verified POD is required before invoicing");
  const taxableAmount = positiveNumber(input.taxableAmount || trip.client_amount, "taxableAmount");
  const taxAmount = nonNegativeNumber(input.taxAmount || 0, "taxAmount");
  const invoiceDate = String(input.invoiceDate || new Date().toISOString().slice(0, 10));
  const due = new Date(`${invoiceDate}T00:00:00Z`); due.setUTCDate(due.getUTCDate() + Number(trip.credit_days || 30));
  const id = recordId("CINV");
  const invoiceNumber = String(input.invoiceNumber || `SL/${new Date().getFullYear().toString().slice(-2)}-${(new Date().getFullYear() + 1).toString().slice(-2)}/${Date.now().toString().slice(-6)}`);
  await binding().prepare(`INSERT INTO tms_client_invoices(id,invoice_number,trip_id,client_id,taxable_amount,tax_amount,total_amount,invoice_date,due_date,status,received_amount) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, invoiceNumber, tripId, String(trip.client_id), taxableAmount, taxAmount, taxableAmount + taxAmount, invoiceDate, due.toISOString().slice(0, 10), "Issued", 0).run();
  return { id, invoiceNumber };
}

export async function submitTmsSupplierBill(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const tripId = requiredText(input, "tripId");
  const trip = await binding().prepare(`SELECT t.*, p.advance_amount FROM tms_trips t JOIN tms_placements p ON p.id=t.placement_id WHERE t.id=?`).bind(tripId).first<Record<string, unknown>>();
  if (!trip) throw new Error("Trip not found");
  const billedAmount = positiveNumber(input.billedAmount || trip.supplier_amount, "billedAmount");
  const billDate = String(input.billDate || new Date().toISOString().slice(0, 10));
  const due = new Date(`${billDate}T00:00:00Z`); due.setUTCDate(due.getUTCDate() + 7);
  const id = recordId("SBILL");
  await binding().prepare(`INSERT INTO tms_supplier_bills(id,bill_number,trip_id,supplier_id,billed_amount,approved_amount,advance_adjusted,balance_payable,audit_status,payment_status,bill_date,due_date,audit_note) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, requiredText(input, "billNumber"), tripId, String(trip.supplier_id), billedAmount, 0, Number(trip.advance_amount || 0), Math.max(0, billedAmount - Number(trip.advance_amount || 0)), "Pending audit", "Blocked", billDate, due.toISOString().slice(0, 10), "").run();
  return { id };
}

export async function auditTmsSupplierBill(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const id = requiredText(input, "id");
  const bill = await binding().prepare(`SELECT b.*, t.pod_status FROM tms_supplier_bills b JOIN tms_trips t ON t.id=b.trip_id WHERE b.id=?`).bind(id).first<Record<string, unknown>>();
  if (!bill) throw new Error("Supplier bill not found");
  if (bill.pod_status !== "Verified") throw new Error("Verified POD is required before supplier bill approval");
  const approvedAmount = positiveNumber(input.approvedAmount || bill.billed_amount, "approvedAmount");
  if (approvedAmount > Number(bill.billed_amount)) throw new Error("approvedAmount cannot exceed billedAmount");
  const balance = Math.max(0, approvedAmount - Number(bill.advance_adjusted));
  await binding().prepare(`UPDATE tms_supplier_bills SET approved_amount=?, balance_payable=?, audit_status='Approved', payment_status=CASE WHEN ?>0 THEN 'Ready to pay' ELSE 'Paid' END, audit_note=? WHERE id=?`)
    .bind(approvedAmount, balance, balance, String(input.auditNote || "Rate, POD and advances matched"), id).run();
}

export async function recordTmsPayment(input: Record<string, unknown>) {
  await ensureTransporterTmsData();
  const direction = requiredText(input, "direction");
  if (!["Inbound", "Outbound"].includes(direction)) throw new Error("direction must be Inbound or Outbound");
  const amount = positiveNumber(input.amount, "amount");
  if (input.invoiceId) {
    if (direction !== "Inbound") throw new Error("Client invoice payments must be inbound");
    const invoice = await binding().prepare(`SELECT total_amount,received_amount FROM tms_client_invoices WHERE id=?`).bind(String(input.invoiceId)).first<Record<string, unknown>>();
    if (!invoice) throw new Error("Client invoice not found");
    const outstanding = Number(invoice.total_amount) - Number(invoice.received_amount);
    if (amount > outstanding) throw new Error("Receipt cannot exceed the invoice outstanding amount");
  }
  if (input.supplierBillId) {
    if (direction !== "Outbound") throw new Error("Supplier bill payments must be outbound");
    const bill = await binding().prepare(`SELECT balance_payable,audit_status FROM tms_supplier_bills WHERE id=?`).bind(String(input.supplierBillId)).first<Record<string, unknown>>();
    if (!bill || bill.audit_status !== "Approved") throw new Error("Supplier bill must be approved before payment");
    if (amount > Number(bill.balance_payable)) throw new Error("Payment cannot exceed the supplier bill balance");
  }
  const id = recordId("PAY");
  const statements = [binding().prepare(`INSERT INTO tms_payments(id,direction,counterparty_type,counterparty_id,trip_id,amount,payment_mode,reference,paid_at,status) VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(id, direction, requiredText(input, "counterpartyType"), requiredText(input, "counterpartyId"), String(input.tripId || ""), amount, requiredText(input, "paymentMode"), requiredText(input, "reference"), String(input.paidAt || new Date().toISOString().slice(0, 10)), "Completed")];
  if (input.invoiceId) statements.push(binding().prepare(`UPDATE tms_client_invoices SET received_amount=MIN(total_amount,received_amount+?), status=CASE WHEN received_amount+?>=total_amount THEN 'Paid' ELSE 'Part paid' END WHERE id=?`).bind(amount, amount, String(input.invoiceId)));
  if (input.supplierBillId) statements.push(binding().prepare(`UPDATE tms_supplier_bills SET payment_status=CASE WHEN balance_payable-?<=0 THEN 'Paid' ELSE 'Part paid' END, balance_payable=MAX(0,balance_payable-?) WHERE id=? AND audit_status='Approved'`).bind(amount, amount, String(input.supplierBillId)));
  await binding().batch(statements);
  return { id };
}
