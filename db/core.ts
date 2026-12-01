import { env } from "./cloudflare-env";

const milestones = ["Vehicle assigned", "Reported", "Loaded", "In transit", "At destination", "Delivered"];
const exceptionSeverities = new Set(["Low", "Medium", "High", "Critical"]);
const chargeSides = new Set(["Customer", "Vendor", "Internal"]);

function recordId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

function requiredText(input: Record<string, unknown>, key: string) {
  const value = String(input[key] ?? "").trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

function positiveAmount(value: unknown, label = "amount") {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100_000_000) throw new Error(`${label} must be a valid positive amount`);
  return Math.round(amount);
}

function binding() {
  if (!env.DB) throw new Error("Cloudflare D1 binding DB is unavailable");
  return env.DB;
}

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS partners (id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL, rating INTEGER NOT NULL DEFAULT 0, verified INTEGER NOT NULL DEFAULT 0, preferred_lanes TEXT NOT NULL DEFAULT '', fleet_size INTEGER NOT NULL DEFAULT 0, on_time_rate INTEGER NOT NULL DEFAULT 0, phone TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Active')`,
  `CREATE TABLE IF NOT EXISTS vehicles (id TEXT PRIMARY KEY, partner_id TEXT NOT NULL, type TEXT NOT NULL, capacity TEXT NOT NULL, current_city TEXT NOT NULL, availability TEXT NOT NULL DEFAULT 'Available', driver_name TEXT NOT NULL, driver_phone TEXT NOT NULL, document_status TEXT NOT NULL DEFAULT 'Verified')`,
  `CREATE TABLE IF NOT EXISTS indents (id TEXT PRIMARY KEY, customer TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, vehicle_type TEXT NOT NULL, material TEXT NOT NULL, weight_tonnes INTEGER NOT NULL DEFAULT 0, vehicles_required INTEGER NOT NULL DEFAULT 1, sell_rate INTEGER NOT NULL DEFAULT 0, buy_rate INTEGER NOT NULL DEFAULT 0, reporting_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Sourcing', owner TEXT NOT NULL DEFAULT 'AK', priority TEXT NOT NULL DEFAULT 'Normal', notes TEXT NOT NULL DEFAULT '', partner_id TEXT, vehicle_id TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS quotes (id INTEGER PRIMARY KEY AUTOINCREMENT, indent_id TEXT NOT NULL, partner_id TEXT NOT NULL, amount INTEGER NOT NULL, reporting_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Open', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS trips (id TEXT PRIMARY KEY, indent_id TEXT NOT NULL UNIQUE, partner_id TEXT NOT NULL, vehicle_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Vehicle assigned', milestone_index INTEGER NOT NULL DEFAULT 0, eta TEXT NOT NULL, origin TEXT NOT NULL, destination TEXT NOT NULL, tracking_status TEXT NOT NULL DEFAULT 'Awaiting driver', pod_status TEXT NOT NULL DEFAULT 'Pending', started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS documents (id INTEGER PRIMARY KEY AUTOINCREMENT, trip_id TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Available')`,
  `CREATE TABLE IF NOT EXISTS ledger_entries (id TEXT PRIMARY KEY, indent_id TEXT NOT NULL, counterparty TEXT NOT NULL, entry_type TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'Due', due_at TEXT NOT NULL, reference TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT '', origin TEXT NOT NULL DEFAULT '', destination TEXT NOT NULL DEFAULT '', vehicle_type TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, name TEXT NOT NULL, short_code TEXT NOT NULL DEFAULT '', gstin TEXT NOT NULL DEFAULT '', contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', credit_days INTEGER NOT NULL DEFAULT 30, credit_limit INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Active', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS customer_locations (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, name TEXT NOT NULL, location_type TEXT NOT NULL DEFAULT 'Plant', city TEXT NOT NULL, state TEXT NOT NULL DEFAULT '', pincode TEXT NOT NULL DEFAULT '', contact_name TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS contracts (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, lane TEXT NOT NULL, vehicle_type TEXT NOT NULL, sell_rate INTEGER NOT NULL, effective_from TEXT NOT NULL, effective_to TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Active')`,
  `CREATE TABLE IF NOT EXISTS trip_events (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, event_type TEXT NOT NULL, status TEXT NOT NULL, location TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', occurred_at TEXT NOT NULL, created_by TEXT NOT NULL DEFAULT 'System')`,
  `CREATE TABLE IF NOT EXISTS trip_exceptions (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, category TEXT NOT NULL, severity TEXT NOT NULL DEFAULT 'Medium', status TEXT NOT NULL DEFAULT 'Open', owner TEXT NOT NULL DEFAULT 'Control Tower', summary TEXT NOT NULL, due_at TEXT NOT NULL, resolved_at TEXT NOT NULL DEFAULT '', resolution TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS trip_charges (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, charge_type TEXT NOT NULL, charge_side TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'Pending approval', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS invoices (id TEXT PRIMARY KEY, invoice_number TEXT NOT NULL UNIQUE, indent_id TEXT NOT NULL, trip_id TEXT NOT NULL, customer TEXT NOT NULL, amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'Draft', invoice_date TEXT NOT NULL, due_date TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS settlements (id TEXT PRIMARY KEY, trip_id TEXT NOT NULL, partner_id TEXT NOT NULL, gross_amount INTEGER NOT NULL, advance_amount INTEGER NOT NULL DEFAULT 0, deductions INTEGER NOT NULL DEFAULT 0, payable_amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'Pending POD', due_date TEXT NOT NULL, reference TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS compliance_records (id TEXT PRIMARY KEY, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL, document_type TEXT NOT NULL, document_number TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending', valid_until TEXT NOT NULL DEFAULT '', verified_at TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS mailboxes (id TEXT PRIMARY KEY, name TEXT NOT NULL, address TEXT NOT NULL UNIQUE, purpose TEXT NOT NULL DEFAULT '', color TEXT NOT NULL DEFAULT 'blue', active INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS mail_threads (id TEXT PRIMARY KEY, mailbox_id TEXT NOT NULL, subject TEXT NOT NULL, contact_name TEXT NOT NULL DEFAULT '', contact_email TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', preview TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Open', priority TEXT NOT NULL DEFAULT 'Normal', assigned_to TEXT NOT NULL DEFAULT 'Unassigned', linked_type TEXT NOT NULL DEFAULT '', linked_id TEXT NOT NULL DEFAULT '', unread_count INTEGER NOT NULL DEFAULT 0, last_message_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS mail_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, thread_id TEXT NOT NULL, direction TEXT NOT NULL, sender_name TEXT NOT NULL DEFAULT '', from_email TEXT NOT NULL DEFAULT '', to_email TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, delivery_status TEXT NOT NULL DEFAULT 'Received', created_by TEXT NOT NULL DEFAULT 'System', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE INDEX IF NOT EXISTS idx_indents_status_reporting ON indents(status, reporting_at)`,
  `CREATE INDEX IF NOT EXISTS idx_quotes_indent_id ON quotes(indent_id)`,
  `CREATE INDEX IF NOT EXISTS idx_vehicles_availability ON vehicles(availability)`,
  `CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status)`,
  `CREATE INDEX IF NOT EXISTS idx_ledger_status ON ledger_entries(status)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads(status, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone)`,
  `CREATE INDEX IF NOT EXISTS idx_customers_status_name ON customers(status, name)`,
  `CREATE INDEX IF NOT EXISTS idx_customer_locations_customer ON customer_locations(customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_contracts_customer_status ON contracts(customer_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_trip_events_trip_occurred ON trip_events(trip_id, occurred_at)`,
  `CREATE INDEX IF NOT EXISTS idx_trip_exceptions_status_severity ON trip_exceptions(status, severity)`,
  `CREATE INDEX IF NOT EXISTS idx_trip_exceptions_trip ON trip_exceptions(trip_id)`,
  `CREATE INDEX IF NOT EXISTS idx_trip_charges_trip_status ON trip_charges(trip_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_status_due ON invoices(status, due_date)`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_trip ON invoices(trip_id)`,
  `CREATE INDEX IF NOT EXISTS idx_settlements_status_due ON settlements(status, due_date)`,
  `CREATE INDEX IF NOT EXISTS idx_settlements_trip ON settlements(trip_id)`,
  `CREATE INDEX IF NOT EXISTS idx_compliance_entity ON compliance_records(entity_type, entity_id)`,
  `CREATE INDEX IF NOT EXISTS idx_compliance_status_validity ON compliance_records(status, valid_until)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_threads_mailbox_updated ON mail_threads(mailbox_id, last_message_at)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_threads_status ON mail_threads(status)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_messages_thread_created ON mail_messages(thread_id, created_at)`,
];

export async function ensureCoreData() {
  const db = binding();
  await db.batch(schemaStatements.map((statement) => db.prepare(statement)));
  const mailboxCount = await db.prepare("SELECT COUNT(*) AS count FROM mailboxes").first<{ count: number }>();
  if ((mailboxCount?.count ?? 0) === 0) {
    const mailSeeds = [
      `INSERT INTO mailboxes VALUES ('MBX-ADMIN','Admin','admin@shunlink.in','Company, compliance and general communication','navy',1)`,
      `INSERT INTO mailboxes VALUES ('MBX-OPS','Operations','operations@shunlink.in','Load placement, reporting and delivery coordination','blue',1)`,
      `INSERT INTO mailboxes VALUES ('MBX-ACCOUNTS','Accounts','accounts@shunlink.in','Invoices, POD follow-up and settlements','green',1)`,
      `INSERT INTO mailboxes VALUES ('MBX-SUPPORT','Support','support@shunlink.in','Client and transport partner assistance','amber',1)`,
      `INSERT INTO mail_threads VALUES ('MAIL-1005','MBX-OPS','Vehicle requirement: Pune to Chennai','Priya Menon','priya@apexsteel.example','Apex Steel','Please confirm availability of one 32 ft MXL for tomorrow reporting.','Open','Urgent','Arjun K.','Indent','IND-2408',2,datetime('now','-12 minutes'),datetime('now','-38 minutes'))`,
      `INSERT INTO mail_threads VALUES ('MAIL-1004','MBX-ACCOUNTS','POD and balance payment — TRP-8891','Ravi Krishnan','ravi@southerncargo.example','Southern Cargo Movers','Signed POD attached. Please process the balance settlement.','Pending','High','Riya M.','Trip','TRP-8891',1,datetime('now','-48 minutes'),datetime('now','-2 hours'))`,
      `INSERT INTO mail_threads VALUES ('MAIL-1003','MBX-OPS','Reporting update for MH04JK9012','Iqbal Khan','dispatch@maadurgatransport.example','Maa Durga Transport','Driver will report at Bhiwandi gate by 18:00.','Open','Normal','Sahil J.','Indent','IND-2406',0,datetime('now','-2 hours'),datetime('now','-4 hours'))`,
      `INSERT INTO mail_threads VALUES ('MAIL-1002','MBX-ADMIN','New shipper onboarding documents','Neha Sharma','neha@northstarfoods.example','Northstar Foods','Sharing GST and billing details for vendor registration.','Resolved','Normal','Arjun K.','Customer','Northstar Foods',0,datetime('now','-1 day'),datetime('now','-2 days'))`,
      `INSERT INTO mail_threads VALUES ('MAIL-1001','MBX-SUPPORT','How do I join the SHUN LINK network?','Manoj Gupta','manoj@guptaroadways.example','Gupta Roadways','We operate 14 owned vehicles from Jaipur and would like to register.','Open','Normal','Unassigned','Lead','Network partner',1,datetime('now','-2 days'),datetime('now','-2 days'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1005','inbound','Priya Menon','priya@apexsteel.example','operations@shunlink.in','Hello team,\n\nPlease confirm availability of one 32 ft MXL for Pune to Chennai. Material is steel components, 18 MT, with reporting tomorrow at 16:00. Top loading only.\n\nRegards,\nPriya','Received','External',datetime('now','-38 minutes'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1005','note','Arjun K.','','','IND-2408 is already published. Three transporter quotes are available; confirm the best vehicle before replying.','Internal','Arjun K.',datetime('now','-20 minutes'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1005','inbound','Priya Menon','priya@apexsteel.example','operations@shunlink.in','Please also share the vehicle and driver details once placed.','Received','External',datetime('now','-12 minutes'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1004','inbound','Ravi Krishnan','ravi@southerncargo.example','accounts@shunlink.in','Dear Accounts,\n\nSigned POD for TRP-8891 has been submitted. Please process the balance settlement and share the UTR.','Received','External',datetime('now','-48 minutes'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1003','outbound','Sahil J.','operations@shunlink.in','dispatch@maadurgatransport.example','Please confirm the reporting time and driver contact for MH04JK9012.','Queued','Sahil J.',datetime('now','-3 hours'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1003','inbound','Iqbal Khan','dispatch@maadurgatransport.example','operations@shunlink.in','Driver will report at Bhiwandi gate by 18:00. Driver contact is already updated in the placement desk.','Received','External',datetime('now','-2 hours'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1002','inbound','Neha Sharma','neha@northstarfoods.example','admin@shunlink.in','Sharing GST and billing details for vendor registration. Please confirm once our customer profile is active.','Received','External',datetime('now','-2 days'))`,
      `INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by,created_at) VALUES ('MAIL-1001','inbound','Manoj Gupta','manoj@guptaroadways.example','support@shunlink.in','Hello SHUN LINK,\n\nWe operate 14 owned vehicles from Jaipur and would like to register as a transport partner. Please share the onboarding process.','Received','External',datetime('now','-2 days'))`,
    ];
    await db.batch(mailSeeds.map((statement) => db.prepare(statement)));
  }
  const count = await db.prepare("SELECT COUNT(*) AS count FROM partners").first<{ count: number }>();
  if ((count?.count ?? 0) === 0) {
    const seeds = [
    `INSERT INTO partners VALUES ('PTR-101','Shree Ganesh Roadlines','Pune',48,1,'Pune–Chennai, Mumbai–Bengaluru',18,94,'+91 98765 21010','Active')`,
    `INSERT INTO partners VALUES ('PTR-102','Maa Durga Transport','Bhiwandi',46,1,'Mumbai–Delhi, Bhiwandi–Jaipur',26,91,'+91 98200 44122','Active')`,
    `INSERT INTO partners VALUES ('PTR-103','Southern Cargo Movers','Chennai',44,1,'Chennai–Pune, Hosur–Ahmedabad',12,88,'+91 98400 11821','Active')`,
    `INSERT INTO partners VALUES ('PTR-104','Rajasthan Freight Co.','Jaipur',42,1,'Delhi–Mumbai, Jaipur–Bhiwandi',9,84,'+91 98110 66318','Active')`,
    `INSERT INTO partners VALUES ('PTR-105','Highway King Logistics','Ahmedabad',39,0,'Ahmedabad–Hosur, Rajkot–Pune',7,78,'+91 99090 77812','Review')`,
    `INSERT INTO vehicles VALUES ('MH12AB4581','PTR-101','32 ft MXL','18 MT','Pune','Available','Ramesh Patil','+91 97641 22018','Verified')`,
    `INSERT INTO vehicles VALUES ('MH04JK9012','PTR-102','22 ft closed','10 MT','Bhiwandi','Available','Iqbal Khan','+91 98920 77231','Verified')`,
    `INSERT INTO vehicles VALUES ('TN52Q1884','PTR-103','32 ft SXL','7 MT','Chennai','Engaged','Murugan S','+91 99401 88344','Verified')`,
    `INSERT INTO vehicles VALUES ('RJ14GH2281','PTR-104','Open 14 tyre','27 MT','Jaipur','Available','Sanjay Meena','+91 98291 64288','Expiring soon')`,
    `INSERT INTO vehicles VALUES ('GJ01MN7732','PTR-105','32 ft SXL','7 MT','Ahmedabad','Available','Vijay Parmar','+91 98981 44532','Pending')`,
    `INSERT INTO vehicles VALUES ('MH12QR6607','PTR-101','Container 20 ft','9 MT','Nashik','Engaged','Dinesh Jadhav','+91 97660 33991','Verified')`,
    `INSERT INTO indents VALUES ('IND-2408','Apex Steel','Pune','Chennai','32 ft MXL','Steel components',18,1,72000,0,'2026-08-25T16:00','Quotes open','AK','Urgent','Top loading only',NULL,NULL,'2026-08-25 08:30:00')`,
    `INSERT INTO indents VALUES ('IND-2406','Northstar Foods','Bhiwandi','Jaipur','22 ft closed','Packaged foods',9,1,56500,51000,'2026-08-25T18:30','Vehicle proposed','RM','High','Dry and clean vehicle','PTR-102','MH04JK9012','2026-08-25 07:45:00')`,
    `INSERT INTO indents VALUES ('IND-2403','Varuna Polymers','Ahmedabad','Hosur','32 ft SXL','Polymer granules',7,1,62500,57000,'2026-08-25T14:30','Placed','SJ','Normal','', 'PTR-105','GJ01MN7732','2026-08-24 16:10:00')`,
    `INSERT INTO indents VALUES ('IND-2398','Meridian Appliances','Nashik','Hyderabad','Container 20 ft','Appliances',8,1,48000,42500,'2026-08-24T12:00','Active','AK','Normal','Handle with care','PTR-101','MH12QR6607','2026-08-24 08:00:00')`,
    `INSERT INTO indents VALUES ('IND-2395','Suryadev Cement','Jaipur','Mumbai','Open 14 tyre','Cement bags',26,1,79000,72000,'2026-08-23T09:00','Active','RM','Normal','Tarpaulin mandatory','PTR-104','RJ14GH2281','2026-08-22 14:30:00')`,
    `INSERT INTO indents VALUES ('IND-2391','BluePeak Pharma','Chennai','Pune','32 ft SXL','Pharma packaging',6,1,61000,55200,'2026-08-22T11:00','Delivered','SJ','High','No transshipment','PTR-103','TN52Q1884','2026-08-21 10:00:00')`,
    `INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES ('IND-2408','PTR-101',65500,'2026-08-25T15:30','Open')`,
    `INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES ('IND-2408','PTR-103',68200,'2026-08-25T17:00','Open')`,
    `INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES ('IND-2408','PTR-105',64100,'2026-08-25T18:15','Open')`,
    `INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES ('IND-2406','PTR-102',51000,'2026-08-25T18:00','Accepted')`,
    `INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES ('IND-2406','PTR-104',52800,'2026-08-25T19:30','Rejected')`,
    `INSERT INTO trips VALUES ('TRP-8898','IND-2398','PTR-101','MH12QR6607','In transit',3,'2026-08-26T07:30','Nashik','Hyderabad','Live · moving','Pending','2026-08-24 13:00:00','2026-08-25 08:45:00')`,
    `INSERT INTO trips VALUES ('TRP-8895','IND-2395','PTR-104','RJ14GH2281','At destination',4,'2026-08-25T10:15','Jaipur','Mumbai','Stopped at consignee','Pending','2026-08-23 10:00:00','2026-08-25 08:12:00')`,
    `INSERT INTO trips VALUES ('TRP-8891','IND-2391','PTR-103','TN52Q1884','Delivered',5,'2026-08-24T18:00','Chennai','Pune','Trip completed','Received','2026-08-22 12:00:00','2026-08-24 17:42:00')`,
    `INSERT INTO documents(trip_id,name,kind,status) VALUES ('TRP-8898','LR-8898.pdf','LR','Available')`,
    `INSERT INTO documents(trip_id,name,kind,status) VALUES ('TRP-8898','E-way bill 4819','E-Way Bill','Available')`,
    `INSERT INTO documents(trip_id,name,kind,status) VALUES ('TRP-8895','Loading photos','Photos','Available')`,
    `INSERT INTO documents(trip_id,name,kind,status) VALUES ('TRP-8891','Signed POD','POD','Verified')`,
    `INSERT INTO ledger_entries VALUES ('LED-501','IND-2398','Meridian Appliances','Receivable',48000,'Due','2026-09-02','INV-2898')`,
    `INSERT INTO ledger_entries VALUES ('LED-502','IND-2398','Shree Ganesh Roadlines','Payable',42500,'Part paid','2026-08-27','ADV ₹36,000')`,
    `INSERT INTO ledger_entries VALUES ('LED-503','IND-2395','Suryadev Cement','Receivable',79000,'Due','2026-08-31','INV-2895')`,
    `INSERT INTO ledger_entries VALUES ('LED-504','IND-2395','Rajasthan Freight Co.','Payable',72000,'Due','2026-08-28','POD pending')`,
    `INSERT INTO ledger_entries VALUES ('LED-505','IND-2391','BluePeak Pharma','Receivable',61000,'Paid','2026-08-26','UTR 288991')`,
    `INSERT INTO ledger_entries VALUES ('LED-506','IND-2391','Southern Cargo Movers','Payable',55200,'Due','2026-08-26','POD verified')`,
    ];
    await db.batch(seeds.map((statement) => db.prepare(statement)));
  }

  const customerCount = await db.prepare("SELECT COUNT(*) AS count FROM customers").first<{ count: number }>();
  if ((customerCount?.count ?? 0) === 0) {
    const tmsSeeds = [
      `INSERT INTO customers VALUES ('CUS-1001','Apex Steel','APEX','27AABCA1234F1Z5','Priya Menon','+91 98210 44021','priya@apexsteel.example',30,2500000,'Active',CURRENT_TIMESTAMP)`,
      `INSERT INTO customers VALUES ('CUS-1002','Northstar Foods','NSF','27AABCN7788K1Z4','Neha Sharma','+91 98190 33521','neha@northstarfoods.example',21,1800000,'Active',CURRENT_TIMESTAMP)`,
      `INSERT INTO customers VALUES ('CUS-1003','Meridian Appliances','MER','27AACCM6632B1Z8','Karan Shah','+91 99301 22881','logistics@meridian.example',30,3200000,'Active',CURRENT_TIMESTAMP)`,
      `INSERT INTO customers VALUES ('CUS-1004','Suryadev Cement','SYC','08AACCS4488M1Z1','Anita Mehta','+91 98290 11892','dispatch@suryadev.example',45,4000000,'Active',CURRENT_TIMESTAMP)`,
      `INSERT INTO customer_locations VALUES ('LOC-APEX-PUN','CUS-1001','Pune Plant','Plant','Pune','Maharashtra','412220','Priya Menon','+91 98210 44021')`,
      `INSERT INTO customer_locations VALUES ('LOC-APEX-CHE','CUS-1001','Chennai DC','Warehouse','Chennai','Tamil Nadu','600096','Receiving Desk','+91 98401 77541')`,
      `INSERT INTO customer_locations VALUES ('LOC-NSF-BHI','CUS-1002','Bhiwandi DC','Warehouse','Bhiwandi','Maharashtra','421302','Warehouse Desk','+91 98200 33518')`,
      `INSERT INTO contracts VALUES ('CON-APEX-01','CUS-1001','Pune to Chennai','32 ft MXL',72000,'2026-07-01','2027-03-31','Active')`,
      `INSERT INTO contracts VALUES ('CON-NSF-01','CUS-1002','Bhiwandi to Jaipur','22 ft closed',56500,'2026-06-01','2027-05-31','Active')`,
      `INSERT INTO contracts VALUES ('CON-MER-01','CUS-1003','Nashik to Hyderabad','Container 20 ft',48000,'2026-04-01','2027-03-31','Active')`,
      `INSERT INTO trip_events VALUES ('EVT-8898-1','TRP-8898','Milestone','Loaded','Nashik','Loading completed and LR generated','2026-08-24T13:18:00','Sahil J.')`,
      `INSERT INTO trip_events VALUES ('EVT-8898-2','TRP-8898','Tracking','In transit','Ahmednagar','GPS ping received; vehicle moving normally','2026-08-25T08:45:00','System')`,
      `INSERT INTO trip_events VALUES ('EVT-8895-1','TRP-8895','Exception','At destination','Mumbai','Waiting for unloading bay','2026-08-25T08:12:00','Control Tower')`,
      `INSERT INTO trip_events VALUES ('EVT-8891-1','TRP-8891','Delivery','Delivered','Pune','Consignee delivery confirmed','2026-08-24T17:42:00','Sahil J.')`,
      `INSERT INTO trip_exceptions VALUES ('EXC-301','TRP-8895','Detention','High','Open','Riya M.','Vehicle waiting at consignee for more than 4 hours','2026-08-31T18:00:00','','',CURRENT_TIMESTAMP)`,
      `INSERT INTO trip_exceptions VALUES ('EXC-302','TRP-8898','Tracking loss','Medium','Monitoring','Control Tower','Primary GPS signal was unavailable for 35 minutes','2026-08-31T17:00:00','','',CURRENT_TIMESTAMP)`,
      `INSERT INTO trip_charges VALUES ('CHG-401','TRP-8898','Fuel advance','Vendor',36000,'Approved','Paid before reporting',CURRENT_TIMESTAMP)`,
      `INSERT INTO trip_charges VALUES ('CHG-402','TRP-8895','Detention','Customer',3500,'Pending approval','Four hours free time exhausted',CURRENT_TIMESTAMP)`,
      `INSERT INTO trip_charges VALUES ('CHG-403','TRP-8895','Driver allowance','Vendor',1200,'Approved','Approved by operations',CURRENT_TIMESTAMP)`,
      `INSERT INTO invoices VALUES ('INV-2898','SL/26-27/2898','IND-2398','TRP-8898','Meridian Appliances',48000,'Issued','2026-08-25','2026-09-24',CURRENT_TIMESTAMP)`,
      `INSERT INTO invoices VALUES ('INV-2895','SL/26-27/2895','IND-2395','TRP-8895','Suryadev Cement',82500,'POD pending','2026-08-25','2026-10-09',CURRENT_TIMESTAMP)`,
      `INSERT INTO invoices VALUES ('INV-2891','SL/26-27/2891','IND-2391','TRP-8891','BluePeak Pharma',61000,'Paid','2026-08-24','2026-09-23',CURRENT_TIMESTAMP)`,
      `INSERT INTO settlements VALUES ('SET-8898','TRP-8898','PTR-101',42500,36000,0,6500,'In transit','2026-08-27','ADV 36000')`,
      `INSERT INTO settlements VALUES ('SET-8895','TRP-8895','PTR-104',72000,50000,0,22000,'Pending POD','2026-08-28','ADV 50000')`,
      `INSERT INTO settlements VALUES ('SET-8891','TRP-8891','PTR-103',55200,45000,0,10200,'Ready','2026-08-26','POD verified')`,
      `INSERT INTO compliance_records VALUES ('CMP-MH12AB4581-RC','Vehicle','MH12AB4581','RC','MH12AB4581','Verified','2034-05-12','2026-08-20')`,
      `INSERT INTO compliance_records VALUES ('CMP-RJ14GH2281-INS','Vehicle','RJ14GH2281','Insurance','POL-RJ-8821','Expiring soon','2026-09-08','2026-08-18')`,
      `INSERT INTO compliance_records VALUES ('CMP-PTR105-GST','Partner','PTR-105','GSTIN','24AABCH8821Q1Z2','Pending','','')`,
      `INSERT INTO compliance_records VALUES ('CMP-TRP8898-EWB','Trip','TRP-8898','E-Way Bill','EWB-4819','Verified','2026-09-02','2026-08-24')`,
    ];
    await db.batch(tmsSeeds.map((statement) => db.prepare(statement)));
  }
  await db.prepare("PRAGMA optimize").run();
}

export async function getCoreState() {
  await ensureCoreData();
  const db = binding();
  const [indents, partners, vehicles, quotes, trips, documents, ledger, leads, mailboxes, mailThreads, mailMessages, customers, customerLocations, contracts, tripEvents, tripExceptions, tripCharges, invoices, settlements, compliance] = await Promise.all([
    db.prepare(`SELECT i.*, p.name AS partner_name, v.driver_name, v.driver_phone, (SELECT COUNT(*) FROM quotes q WHERE q.indent_id=i.id) AS quote_count FROM indents i LEFT JOIN partners p ON p.id=i.partner_id LEFT JOIN vehicles v ON v.id=i.vehicle_id ORDER BY i.created_at DESC`).all(),
    db.prepare(`SELECT * FROM partners ORDER BY verified DESC, rating DESC`).all(),
    db.prepare(`SELECT v.*, p.name AS partner_name FROM vehicles v JOIN partners p ON p.id=v.partner_id ORDER BY v.availability DESC, v.id`).all(),
    db.prepare(`SELECT q.*, p.name AS partner_name, p.rating, p.on_time_rate FROM quotes q JOIN partners p ON p.id=q.partner_id ORDER BY q.amount`).all(),
    db.prepare(`SELECT t.*, i.customer, p.name AS partner_name, v.driver_name, v.driver_phone, v.type AS vehicle_type FROM trips t JOIN indents i ON i.id=t.indent_id JOIN partners p ON p.id=t.partner_id JOIN vehicles v ON v.id=t.vehicle_id ORDER BY t.updated_at DESC`).all(),
    db.prepare(`SELECT * FROM documents ORDER BY id DESC`).all(),
    db.prepare(`SELECT * FROM ledger_entries ORDER BY due_at`).all(),
    db.prepare(`SELECT * FROM leads ORDER BY created_at DESC LIMIT 250`).all(),
    db.prepare(`SELECT * FROM mailboxes WHERE active=1 AND id IN ('MBX-ADMIN','MBX-OPS','MBX-ACCOUNTS','MBX-SUPPORT') ORDER BY id`).all(),
    db.prepare(`SELECT t.*, b.name AS mailbox_name, b.address AS mailbox_address, b.color AS mailbox_color FROM mail_threads t JOIN mailboxes b ON b.id=t.mailbox_id WHERE b.id IN ('MBX-ADMIN','MBX-OPS','MBX-ACCOUNTS','MBX-SUPPORT') ORDER BY t.last_message_at DESC LIMIT 500`).all(),
    db.prepare(`SELECT m.* FROM mail_messages m JOIN mail_threads t ON t.id=m.thread_id WHERE t.mailbox_id IN ('MBX-ADMIN','MBX-OPS','MBX-ACCOUNTS','MBX-SUPPORT') ORDER BY m.created_at, m.id`).all(),
    db.prepare(`SELECT * FROM customers ORDER BY status, name`).all(),
    db.prepare(`SELECT l.*, c.name AS customer_name FROM customer_locations l JOIN customers c ON c.id=l.customer_id ORDER BY c.name, l.name`).all(),
    db.prepare(`SELECT c.*, u.name AS customer_name FROM contracts c JOIN customers u ON u.id=c.customer_id ORDER BY c.effective_to`).all(),
    db.prepare(`SELECT * FROM trip_events ORDER BY occurred_at DESC`).all(),
    db.prepare(`SELECT e.*, t.origin, t.destination, i.customer FROM trip_exceptions e JOIN trips t ON t.id=e.trip_id JOIN indents i ON i.id=t.indent_id ORDER BY CASE e.severity WHEN 'Critical' THEN 0 WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 ELSE 3 END, e.due_at`).all(),
    db.prepare(`SELECT c.*, t.indent_id FROM trip_charges c JOIN trips t ON t.id=c.trip_id ORDER BY c.created_at DESC`).all(),
    db.prepare(`SELECT * FROM invoices ORDER BY due_date`).all(),
    db.prepare(`SELECT s.*, p.name AS partner_name FROM settlements s JOIN partners p ON p.id=s.partner_id ORDER BY s.due_date`).all(),
    db.prepare(`SELECT * FROM compliance_records ORDER BY CASE status WHEN 'Expired' THEN 0 WHEN 'Expiring soon' THEN 1 WHEN 'Pending' THEN 2 ELSE 3 END, valid_until`).all(),
  ]);
  return {
    indents: indents.results, partners: partners.results, vehicles: vehicles.results, quotes: quotes.results,
    trips: trips.results, documents: documents.results, ledger: ledger.results, leads: leads.results,
    mailboxes: mailboxes.results, mailThreads: mailThreads.results, mailMessages: mailMessages.results,
    customers: customers.results, customerLocations: customerLocations.results, contracts: contracts.results,
    tripEvents: tripEvents.results, tripExceptions: tripExceptions.results, tripCharges: tripCharges.results,
    invoices: invoices.results, settlements: settlements.results, compliance: compliance.results, milestones,
  };
}

export async function createIndent(input: Record<string, unknown>) {
  await ensureCoreData();
  const required = ["customer", "origin", "destination", "vehicleType", "reportingAt"];
  for (const key of required) if (!String(input[key] ?? "").trim()) throw new Error(`${key} is required`);
  const id = `IND-${Date.now().toString().slice(-6)}`;
  await binding().prepare(`INSERT INTO indents (id,customer,origin,destination,vehicle_type,material,weight_tonnes,vehicles_required,sell_rate,reporting_at,status,owner,priority,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, String(input.customer), String(input.origin), String(input.destination), String(input.vehicleType), String(input.material || "General cargo"), Number(input.weightTonnes || 0), Number(input.vehiclesRequired || 1), Number(input.sellRate || 0), String(input.reportingAt), "Sourcing", String(input.owner || "AK"), String(input.priority || "Normal"), String(input.notes || "")).run();
  return { id };
}

export async function addQuote(input: Record<string, unknown>) {
  await ensureCoreData();
  const indentId = String(input.indentId || ""); const partnerId = String(input.partnerId || ""); const amount = Number(input.amount || 0);
  if (!indentId || !partnerId || amount <= 0) throw new Error("Indent, partner and valid amount are required");
  const reportingAt = String(input.reportingAt || new Date().toISOString().slice(0, 16));
  await binding().batch([
    binding().prepare(`INSERT INTO quotes(indent_id,partner_id,amount,reporting_at,status) VALUES (?,?,?,?,?)`).bind(indentId, partnerId, amount, reportingAt, "Open"),
    binding().prepare(`UPDATE indents SET status='Quotes open' WHERE id=? AND status='Sourcing'`).bind(indentId),
  ]);
}

export async function acceptQuote(input: Record<string, unknown>) {
  await ensureCoreData();
  const quoteId = Number(input.quoteId); const vehicleId = String(input.vehicleId || "");
  const quote = await binding().prepare(`SELECT q.*, i.origin, i.destination, i.customer, i.sell_rate FROM quotes q JOIN indents i ON i.id=q.indent_id WHERE q.id=?`).bind(quoteId).first<Record<string, unknown>>();
  if (!quote || !vehicleId) throw new Error("Quote and vehicle are required");
  const tripId = recordId("TRP"); const indentId = String(quote.indent_id); const partnerId = String(quote.partner_id); const buyRate = Number(quote.amount);
  const eta = new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString().slice(0, 16);
  const ledTime = Date.now().toString().slice(-6);
  const invoiceId = recordId("INV"); const settlementId = recordId("SET"); const eventId = recordId("EVT");
  const invoiceNumber = `SL/${new Date().getFullYear().toString().slice(-2)}-${(new Date().getFullYear() + 1).toString().slice(-2)}/${Date.now().toString().slice(-6)}`;
  const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await binding().batch([
    binding().prepare(`UPDATE quotes SET status=CASE WHEN id=? THEN 'Accepted' ELSE 'Rejected' END WHERE indent_id=?`).bind(quoteId, indentId),
    binding().prepare(`UPDATE indents SET status='Placed', buy_rate=?, partner_id=?, vehicle_id=? WHERE id=?`).bind(buyRate, partnerId, vehicleId, indentId),
    binding().prepare(`UPDATE vehicles SET availability='Engaged' WHERE id=?`).bind(vehicleId),
    binding().prepare(`INSERT INTO trips (id,indent_id,partner_id,vehicle_id,status,milestone_index,eta,origin,destination,tracking_status,pod_status) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(tripId, indentId, partnerId, vehicleId, "Vehicle assigned", 0, eta, String(quote.origin), String(quote.destination), "Driver notified", "Pending"),
    binding().prepare(`INSERT INTO ledger_entries VALUES (?,?,?,?,?,?,?,?)`).bind(`LED-R${ledTime}`, indentId, String(quote.customer), "Receivable", Number(quote.sell_rate), "Due", eta.slice(0, 10), "To invoice"),
    binding().prepare(`INSERT INTO ledger_entries VALUES (?,?,?,?,?,?,?,?)`).bind(`LED-P${ledTime}`, indentId, partnerId, "Payable", buyRate, "Due", eta.slice(0, 10), "Advance pending"),
    binding().prepare(`INSERT INTO invoices(id,invoice_number,indent_id,trip_id,customer,amount,status,invoice_date,due_date) VALUES (?,?,?,?,?,?,?,?,?)`).bind(invoiceId, invoiceNumber, indentId, tripId, String(quote.customer), Number(quote.sell_rate), "Draft", new Date().toISOString().slice(0, 10), dueDate),
    binding().prepare(`INSERT INTO settlements(id,trip_id,partner_id,gross_amount,advance_amount,deductions,payable_amount,status,due_date,reference) VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(settlementId, tripId, partnerId, buyRate, 0, 0, buyRate, "Pending POD", eta.slice(0, 10), ""),
    binding().prepare(`INSERT INTO trip_events VALUES (?,?,?,?,?,?,?,?)`).bind(eventId, tripId, "Placement", "Vehicle assigned", String(quote.origin), "Quote accepted and vehicle placed", new Date().toISOString(), "Procurement"),
  ]);
  return { tripId };
}

export async function advanceTrip(input: Record<string, unknown>) {
  await ensureCoreData();
  const tripId = String(input.tripId || "");
  const trip = await binding().prepare(`SELECT milestone_index, indent_id FROM trips WHERE id=?`).bind(tripId).first<{ milestone_index: number; indent_id: string }>();
  if (!trip) throw new Error("Trip not found");
  const next = Math.min(trip.milestone_index + 1, milestones.length - 1); const status = milestones[next];
  const tracking = next >= 5 ? "Trip completed" : next >= 3 ? "Live · moving" : next >= 1 ? "Driver confirmed" : "Driver notified";
  const statements = [
    binding().prepare(`UPDATE trips SET milestone_index=?, status=?, tracking_status=?, pod_status=CASE WHEN ?=5 THEN 'Received' ELSE pod_status END, updated_at=CURRENT_TIMESTAMP WHERE id=?`).bind(next, status, tracking, next, tripId),
    binding().prepare(`UPDATE indents SET status=? WHERE id=?`).bind(next >= 5 ? "Delivered" : next >= 2 ? "Active" : "Placed", trip.indent_id),
    binding().prepare(`INSERT INTO trip_events VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), tripId, "Milestone", status, "", `Trip moved to ${status}`, new Date().toISOString(), String(input.createdBy || "Operations")),
  ];
  if (next === 2) statements.push(binding().prepare(`INSERT INTO documents(trip_id,name,kind,status) SELECT ?, 'LR-' || ?, 'LR', 'Available' WHERE NOT EXISTS (SELECT 1 FROM documents WHERE trip_id=? AND kind='LR')`).bind(tripId, tripId.slice(-4), tripId));
  if (next === 5) {
    statements.push(binding().prepare(`INSERT INTO documents(trip_id,name,kind,status) SELECT ?, 'Signed POD', 'POD', 'Verified' WHERE NOT EXISTS (SELECT 1 FROM documents WHERE trip_id=? AND kind='POD')`).bind(tripId, tripId));
    statements.push(binding().prepare(`UPDATE invoices SET status=CASE WHEN status='Draft' OR status='POD pending' THEN 'Ready to issue' ELSE status END WHERE trip_id=?`).bind(tripId));
    statements.push(binding().prepare(`UPDATE settlements SET status=CASE WHEN status='Pending POD' OR status='In transit' THEN 'Ready' ELSE status END WHERE trip_id=?`).bind(tripId));
  }
  await binding().batch(statements);
}

export async function markPaid(input: Record<string, unknown>) {
  await ensureCoreData(); const id = String(input.id || ""); if (!id) throw new Error("Ledger entry is required");
  const reference = String(input.reference || `UTR ${Date.now().toString().slice(-6)}`);
  await binding().prepare(`UPDATE ledger_entries SET status='Paid', reference=? WHERE id=?`).bind(reference, id).run();
}

export async function createCustomer(input: Record<string, unknown>) {
  await ensureCoreData();
  const name = requiredText(input, "name");
  const id = recordId("CUS");
  const creditDays = Math.max(0, Math.min(180, Number(input.creditDays || 30)));
  const creditLimit = Math.max(0, Math.round(Number(input.creditLimit || 0)));
  await binding().prepare(`INSERT INTO customers(id,name,short_code,gstin,contact_name,phone,email,credit_days,credit_limit,status) VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, name, String(input.shortCode || "").trim().toUpperCase(), String(input.gstin || "").trim().toUpperCase(), String(input.contactName || "").trim(), String(input.phone || "").trim(), String(input.email || "").trim().toLowerCase(), creditDays, creditLimit, "Active").run();
  return { id };
}

export async function createTripException(input: Record<string, unknown>) {
  await ensureCoreData();
  const tripId = requiredText(input, "tripId"); const summary = requiredText(input, "summary");
  const category = requiredText(input, "category"); const severity = String(input.severity || "Medium");
  if (!exceptionSeverities.has(severity)) throw new Error("Invalid exception severity");
  const trip = await binding().prepare(`SELECT id FROM trips WHERE id=?`).bind(tripId).first();
  if (!trip) throw new Error("Trip not found");
  const id = recordId("EXC"); const dueAt = String(input.dueAt || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString());
  await binding().batch([
    binding().prepare(`INSERT INTO trip_exceptions(id,trip_id,category,severity,status,owner,summary,due_at) VALUES (?,?,?,?,?,?,?,?)`).bind(id, tripId, category, severity, "Open", String(input.owner || "Control Tower"), summary, dueAt),
    binding().prepare(`INSERT INTO trip_events VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), tripId, "Exception", "Open", "", `${category}: ${summary}`, new Date().toISOString(), String(input.createdBy || "Control Tower")),
  ]);
  return { id };
}

export async function resolveTripException(input: Record<string, unknown>) {
  await ensureCoreData();
  const id = requiredText(input, "id"); const resolution = requiredText(input, "resolution");
  const exception = await binding().prepare(`SELECT trip_id, category FROM trip_exceptions WHERE id=? AND status!='Resolved'`).bind(id).first<{ trip_id: string; category: string }>();
  if (!exception) throw new Error("Open exception not found");
  await binding().batch([
    binding().prepare(`UPDATE trip_exceptions SET status='Resolved', resolution=?, resolved_at=? WHERE id=?`).bind(resolution, new Date().toISOString(), id),
    binding().prepare(`INSERT INTO trip_events VALUES (?,?,?,?,?,?,?,?)`).bind(recordId("EVT"), exception.trip_id, "Exception resolved", "Resolved", "", `${exception.category}: ${resolution}`, new Date().toISOString(), String(input.createdBy || "Control Tower")),
  ]);
}

export async function addTripCharge(input: Record<string, unknown>) {
  await ensureCoreData();
  const tripId = requiredText(input, "tripId"); const chargeType = requiredText(input, "chargeType");
  const chargeSide = String(input.chargeSide || "Internal"); const amount = positiveAmount(input.amount);
  if (!chargeSides.has(chargeSide)) throw new Error("Invalid charge side");
  const trip = await binding().prepare(`SELECT id FROM trips WHERE id=?`).bind(tripId).first();
  if (!trip) throw new Error("Trip not found");
  const id = recordId("CHG");
  await binding().prepare(`INSERT INTO trip_charges(id,trip_id,charge_type,charge_side,amount,status,note) VALUES (?,?,?,?,?,?,?)`)
    .bind(id, tripId, chargeType, chargeSide, amount, "Pending approval", String(input.note || "")).run();
  return { id };
}

export async function approveTripCharge(input: Record<string, unknown>) {
  await ensureCoreData(); const id = requiredText(input, "id");
  const charge = await binding().prepare(`SELECT trip_id, charge_side, amount FROM trip_charges WHERE id=? AND status='Pending approval'`).bind(id).first<{ trip_id: string; charge_side: string; amount: number }>();
  if (!charge) throw new Error("Pending charge not found");
  const statements = [binding().prepare(`UPDATE trip_charges SET status='Approved' WHERE id=?`).bind(id)];
  if (charge.charge_side === "Customer") statements.push(binding().prepare(`UPDATE invoices SET amount=amount+? WHERE trip_id=? AND status!='Paid'`).bind(charge.amount, charge.trip_id));
  if (charge.charge_side === "Vendor") statements.push(binding().prepare(`UPDATE settlements SET gross_amount=gross_amount+?, payable_amount=payable_amount+? WHERE trip_id=? AND status!='Paid'`).bind(charge.amount, charge.amount, charge.trip_id));
  await binding().batch(statements);
}

export async function updateInvoiceStatus(input: Record<string, unknown>) {
  await ensureCoreData(); const id = requiredText(input, "id"); const status = requiredText(input, "status");
  const allowed = new Set(["Draft", "POD pending", "Ready to issue", "Issued", "Part paid", "Paid", "Disputed"]);
  if (!allowed.has(status)) throw new Error("Invalid invoice status");
  await binding().prepare(`UPDATE invoices SET status=? WHERE id=?`).bind(status, id).run();
}

export async function updateSettlementStatus(input: Record<string, unknown>) {
  await ensureCoreData(); const id = requiredText(input, "id"); const status = requiredText(input, "status");
  const allowed = new Set(["Pending POD", "In transit", "Ready", "Part paid", "Paid", "On hold"]);
  if (!allowed.has(status)) throw new Error("Invalid settlement status");
  const reference = status === "Paid" ? String(input.reference || `UTR ${Date.now().toString().slice(-6)}`) : String(input.reference || "");
  await binding().prepare(`UPDATE settlements SET status=?, reference=CASE WHEN ?!='' THEN ? ELSE reference END WHERE id=?`).bind(status, reference, reference, id).run();
}

export async function createComplianceRecord(input: Record<string, unknown>) {
  await ensureCoreData();
  const entityType = requiredText(input, "entityType"); const entityId = requiredText(input, "entityId"); const documentType = requiredText(input, "documentType");
  const id = recordId("CMP");
  await binding().prepare(`INSERT INTO compliance_records(id,entity_type,entity_id,document_type,document_number,status,valid_until,verified_at) VALUES (?,?,?,?,?,?,?,?)`)
    .bind(id, entityType, entityId, documentType, String(input.documentNumber || ""), String(input.status || "Pending"), String(input.validUntil || ""), input.status === "Verified" ? new Date().toISOString().slice(0, 10) : "").run();
  return { id };
}

export async function createLead(input: Record<string, unknown>) {
  await ensureCoreData();
  if (String(input.website || "").trim()) return { accepted: true };
  const phone = String(input.phone || "").replace(/\D/g, "");
  if (!/^\d{10}$/.test(phone)) throw new Error("Enter a valid 10-digit mobile number");
  const kind = String(input.kind || "general").slice(0, 40);
  const recent = await binding().prepare(`SELECT COUNT(*) AS count FROM leads WHERE phone=? AND created_at >= datetime('now','-10 minutes')`).bind(phone).first<{ count: number }>();
  if ((recent?.count ?? 0) >= 3) throw new Error("We already received your request. Our freight desk will contact you shortly.");
  const id = `LEAD-${Date.now().toString(36).toUpperCase()}`;
  await binding().prepare(`INSERT INTO leads (id,kind,name,company,phone,email,role,origin,destination,vehicle_type,message) VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(
    id, kind, String(input.name || "").slice(0, 100), String(input.company || "").slice(0, 120), phone,
    String(input.email || "").slice(0, 160), String(input.role || "").slice(0, 60), String(input.origin || "").slice(0, 100),
    String(input.destination || "").slice(0, 100), String(input.vehicleType || "").slice(0, 100), String(input.message || "").slice(0, 1000),
  ).run();
  return { accepted: true, id };
}

function cleanText(value: unknown, limit: number) {
  return String(value || "").trim().slice(0, limit);
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function createMailThread(input: Record<string, unknown>) {
  await ensureCoreData();
  const mailboxId = cleanText(input.mailboxId, 40);
  const toEmail = cleanText(input.toEmail, 200).toLowerCase();
  const subject = cleanText(input.subject, 200);
  const body = cleanText(input.body, 8000);
  if (!mailboxId || !validEmail(toEmail) || !subject || !body) throw new Error("Mailbox, valid recipient, subject and message are required");
  const mailbox = await binding().prepare(`SELECT address FROM mailboxes WHERE id=? AND active=1`).bind(mailboxId).first<{ address: string }>();
  if (!mailbox) throw new Error("Mailbox not found");
  const id = `MAIL-${Date.now().toString(36).toUpperCase()}`;
  const contactName = cleanText(input.contactName, 120) || toEmail.split("@")[0];
  const company = cleanText(input.company, 160);
  const assignedTo = cleanText(input.assignedTo, 80) || "Unassigned";
  const linkedType = cleanText(input.linkedType, 40);
  const linkedId = cleanText(input.linkedId, 120);
  const preview = body.replace(/\s+/g, " ").slice(0, 220);
  await binding().batch([
    binding().prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0)`).bind(id, mailboxId, subject, contactName, toEmail, company, preview, "Pending", "Normal", assignedTo, linkedType, linkedId),
    binding().prepare(`INSERT INTO mail_messages (thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(id, "outbound", assignedTo, mailbox.address, toEmail, body, "Queued", assignedTo),
  ]);
  return { id, deliveryStatus: "Queued" };
}

export async function sendMailMessage(input: Record<string, unknown>) {
  await ensureCoreData();
  const threadId = cleanText(input.threadId, 80);
  const body = cleanText(input.body, 8000);
  const mode = input.mode === "note" ? "note" : "reply";
  const createdBy = cleanText(input.createdBy, 80) || "SHUN LINK team";
  if (!threadId || !body) throw new Error("Conversation and message are required");
  const thread = await binding().prepare(`SELECT t.contact_email, b.address FROM mail_threads t JOIN mailboxes b ON b.id=t.mailbox_id WHERE t.id=?`).bind(threadId).first<{ contact_email: string; address: string }>();
  if (!thread) throw new Error("Conversation not found");
  const direction = mode === "note" ? "note" : "outbound";
  const deliveryStatus = mode === "note" ? "Internal" : "Queued";
  const fromEmail = mode === "note" ? "" : thread.address;
  const toEmail = mode === "note" ? "" : thread.contact_email;
  const preview = body.replace(/\s+/g, " ").slice(0, 220);
  await binding().batch([
    binding().prepare(`INSERT INTO mail_messages (thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(threadId, direction, createdBy, fromEmail, toEmail, body, deliveryStatus, createdBy),
    binding().prepare(`UPDATE mail_threads SET preview=?, last_message_at=CURRENT_TIMESTAMP, unread_count=0, status=CASE WHEN ?='reply' THEN 'Pending' ELSE status END WHERE id=?`).bind(preview, mode, threadId),
  ]);
  return { deliveryStatus };
}

export async function updateMailThread(input: Record<string, unknown>) {
  await ensureCoreData();
  const threadId = cleanText(input.threadId, 80);
  const existing = await binding().prepare(`SELECT status, priority, assigned_to FROM mail_threads WHERE id=?`).bind(threadId).first<{ status: string; priority: string; assigned_to: string }>();
  if (!existing) throw new Error("Conversation not found");
  const requestedStatus = cleanText(input.status, 30) || existing.status;
  const requestedPriority = cleanText(input.priority, 30) || existing.priority;
  const status = ["Open", "Pending", "Resolved"].includes(requestedStatus) ? requestedStatus : existing.status;
  const priority = ["Normal", "High", "Urgent"].includes(requestedPriority) ? requestedPriority : existing.priority;
  const assignedTo = input.assignedTo === undefined ? existing.assigned_to : cleanText(input.assignedTo, 80) || "Unassigned";
  await binding().prepare(`UPDATE mail_threads SET status=?, priority=?, assigned_to=? WHERE id=?`).bind(status, priority, assignedTo, threadId).run();
  return { status, priority, assignedTo };
}

export async function markMailRead(input: Record<string, unknown>) {
  await ensureCoreData();
  const threadId = cleanText(input.threadId, 80);
  if (!threadId) throw new Error("Conversation is required");
  await binding().prepare(`UPDATE mail_threads SET unread_count=0 WHERE id=?`).bind(threadId).run();
  return { read: true };
}
