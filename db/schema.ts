import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const partners = sqliteTable("partners", {
  id: text("id").primaryKey(), name: text("name").notNull(), city: text("city").notNull(),
  rating: integer("rating").notNull().default(0), verified: integer("verified", { mode: "boolean" }).notNull().default(false),
  preferredLanes: text("preferred_lanes").notNull().default(""), fleetSize: integer("fleet_size").notNull().default(0),
  onTimeRate: integer("on_time_rate").notNull().default(0), phone: text("phone").notNull().default(""), status: text("status").notNull().default("Active"),
});

export const vehicles = sqliteTable("vehicles", {
  id: text("id").primaryKey(), partnerId: text("partner_id").notNull(), type: text("type").notNull(), capacity: text("capacity").notNull(),
  currentCity: text("current_city").notNull(), availability: text("availability").notNull().default("Available"),
  driverName: text("driver_name").notNull(), driverPhone: text("driver_phone").notNull(), documentStatus: text("document_status").notNull().default("Verified"),
}, (table) => [index("idx_vehicles_availability").on(table.availability)]);

export const indents = sqliteTable("indents", {
  id: text("id").primaryKey(), customer: text("customer").notNull(), origin: text("origin").notNull(), destination: text("destination").notNull(),
  vehicleType: text("vehicle_type").notNull(), material: text("material").notNull(), weightTonnes: integer("weight_tonnes").notNull().default(0),
  vehiclesRequired: integer("vehicles_required").notNull().default(1), sellRate: integer("sell_rate").notNull().default(0), buyRate: integer("buy_rate").notNull().default(0),
  reportingAt: text("reporting_at").notNull(), status: text("status").notNull().default("Sourcing"), owner: text("owner").notNull().default("AK"),
  priority: text("priority").notNull().default("Normal"), notes: text("notes").notNull().default(""), partnerId: text("partner_id"), vehicleId: text("vehicle_id"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_indents_status_reporting").on(table.status, table.reportingAt)]);

export const quotes = sqliteTable("quotes", {
  id: integer("id").primaryKey({ autoIncrement: true }), indentId: text("indent_id").notNull(), partnerId: text("partner_id").notNull(),
  amount: integer("amount").notNull(), reportingAt: text("reporting_at").notNull(), status: text("status").notNull().default("Open"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_quotes_indent_id").on(table.indentId)]);

export const trips = sqliteTable("trips", {
  id: text("id").primaryKey(), indentId: text("indent_id").notNull().unique(), partnerId: text("partner_id").notNull(), vehicleId: text("vehicle_id").notNull(),
  status: text("status").notNull().default("Vehicle assigned"), milestoneIndex: integer("milestone_index").notNull().default(0), eta: text("eta").notNull(),
  origin: text("origin").notNull(), destination: text("destination").notNull(), trackingStatus: text("tracking_status").notNull().default("Awaiting driver"),
  podStatus: text("pod_status").notNull().default("Pending"), startedAt: text("started_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_trips_status").on(table.status)]);

export const documents = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }), tripId: text("trip_id").notNull(), name: text("name").notNull(),
  kind: text("kind").notNull(), status: text("status").notNull().default("Available"),
});

export const ledgerEntries = sqliteTable("ledger_entries", {
  id: text("id").primaryKey(), indentId: text("indent_id").notNull(), counterparty: text("counterparty").notNull(), entryType: text("entry_type").notNull(),
  amount: integer("amount").notNull(), status: text("status").notNull().default("Due"), dueAt: text("due_at").notNull(), reference: text("reference").notNull().default(""),
}, (table) => [index("idx_ledger_status").on(table.status)]);

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(), kind: text("kind").notNull(), name: text("name").notNull().default(""),
  company: text("company").notNull().default(""), phone: text("phone").notNull(), email: text("email").notNull().default(""),
  role: text("role").notNull().default(""), origin: text("origin").notNull().default(""), destination: text("destination").notNull().default(""),
  vehicleType: text("vehicle_type").notNull().default(""), message: text("message").notNull().default(""),
  status: text("status").notNull().default("New"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_leads_status_created").on(table.status, table.createdAt), index("idx_leads_phone").on(table.phone)]);

export const customers = sqliteTable("customers", {
  id: text("id").primaryKey(), name: text("name").notNull(), shortCode: text("short_code").notNull().default(""),
  gstin: text("gstin").notNull().default(""), contactName: text("contact_name").notNull().default(""),
  phone: text("phone").notNull().default(""), email: text("email").notNull().default(""),
  creditDays: integer("credit_days").notNull().default(30), creditLimit: integer("credit_limit").notNull().default(0),
  status: text("status").notNull().default("Active"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_customers_status_name").on(table.status, table.name)]);

export const customerLocations = sqliteTable("customer_locations", {
  id: text("id").primaryKey(), customerId: text("customer_id").notNull(), name: text("name").notNull(),
  locationType: text("location_type").notNull().default("Plant"), city: text("city").notNull(),
  state: text("state").notNull().default(""), pincode: text("pincode").notNull().default(""),
  contactName: text("contact_name").notNull().default(""), phone: text("phone").notNull().default(""),
}, (table) => [index("idx_customer_locations_customer").on(table.customerId)]);

export const contracts = sqliteTable("contracts", {
  id: text("id").primaryKey(), customerId: text("customer_id").notNull(), lane: text("lane").notNull(),
  vehicleType: text("vehicle_type").notNull(), sellRate: integer("sell_rate").notNull(),
  effectiveFrom: text("effective_from").notNull(), effectiveTo: text("effective_to").notNull(),
  status: text("status").notNull().default("Active"),
}, (table) => [index("idx_contracts_customer_status").on(table.customerId, table.status)]);

export const tripEvents = sqliteTable("trip_events", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), eventType: text("event_type").notNull(),
  status: text("status").notNull(), location: text("location").notNull().default(""),
  note: text("note").notNull().default(""), occurredAt: text("occurred_at").notNull(),
  createdBy: text("created_by").notNull().default("System"),
}, (table) => [index("idx_trip_events_trip_occurred").on(table.tripId, table.occurredAt)]);

export const tripExceptions = sqliteTable("trip_exceptions", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), category: text("category").notNull(),
  severity: text("severity").notNull().default("Medium"), status: text("status").notNull().default("Open"),
  owner: text("owner").notNull().default("Control Tower"), summary: text("summary").notNull(),
  dueAt: text("due_at").notNull(), resolvedAt: text("resolved_at").notNull().default(""),
  resolution: text("resolution").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_trip_exceptions_status_severity").on(table.status, table.severity), index("idx_trip_exceptions_trip").on(table.tripId)]);

export const tripCharges = sqliteTable("trip_charges", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), chargeType: text("charge_type").notNull(),
  chargeSide: text("charge_side").notNull(), amount: integer("amount").notNull(),
  status: text("status").notNull().default("Pending approval"), note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_trip_charges_trip_status").on(table.tripId, table.status)]);

export const invoices = sqliteTable("invoices", {
  id: text("id").primaryKey(), invoiceNumber: text("invoice_number").notNull().unique(), indentId: text("indent_id").notNull(),
  tripId: text("trip_id").notNull(), customer: text("customer").notNull(), amount: integer("amount").notNull(),
  status: text("status").notNull().default("Draft"), invoiceDate: text("invoice_date").notNull(),
  dueDate: text("due_date").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_invoices_status_due").on(table.status, table.dueDate), index("idx_invoices_trip").on(table.tripId)]);

export const settlements = sqliteTable("settlements", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), partnerId: text("partner_id").notNull(),
  grossAmount: integer("gross_amount").notNull(), advanceAmount: integer("advance_amount").notNull().default(0),
  deductions: integer("deductions").notNull().default(0), payableAmount: integer("payable_amount").notNull(),
  status: text("status").notNull().default("Pending POD"), dueDate: text("due_date").notNull(),
  reference: text("reference").notNull().default(""),
}, (table) => [index("idx_settlements_status_due").on(table.status, table.dueDate), index("idx_settlements_trip").on(table.tripId)]);

export const complianceRecords = sqliteTable("compliance_records", {
  id: text("id").primaryKey(), entityType: text("entity_type").notNull(), entityId: text("entity_id").notNull(),
  documentType: text("document_type").notNull(), documentNumber: text("document_number").notNull().default(""),
  status: text("status").notNull().default("Pending"), validUntil: text("valid_until").notNull().default(""),
  verifiedAt: text("verified_at").notNull().default(""),
}, (table) => [index("idx_compliance_entity").on(table.entityType, table.entityId), index("idx_compliance_status_validity").on(table.status, table.validUntil)]);

// Transporter TMS domain. These records are intentionally separate from the
// broker marketplace above: SHUN LINK receives client indents, sources market
// capacity from an owner/broker/fleet vendor, places a vehicle, executes the
// trip, then reconciles client receivables and supplier payables.
export const tmsClients = sqliteTable("tms_clients", {
  id: text("id").primaryKey(), name: text("name").notNull(), code: text("code").notNull().unique(),
  gstin: text("gstin").notNull().default(""), contactName: text("contact_name").notNull().default(""),
  phone: text("phone").notNull().default(""), email: text("email").notNull().default(""),
  creditDays: integer("credit_days").notNull().default(30), status: text("status").notNull().default("Active"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_clients_status_name").on(table.status, table.name)]);

export const tmsClientLocations = sqliteTable("tms_client_locations", {
  id: text("id").primaryKey(), clientId: text("client_id").notNull(), name: text("name").notNull(),
  locationType: text("location_type").notNull().default("Plant"), city: text("city").notNull(), state: text("state").notNull().default(""),
  pincode: text("pincode").notNull().default(""), contactName: text("contact_name").notNull().default(""), phone: text("phone").notNull().default(""),
}, (table) => [index("idx_tms_client_locations_client").on(table.clientId)]);

export const tmsClientContracts = sqliteTable("tms_client_contracts", {
  id: text("id").primaryKey(), clientId: text("client_id").notNull(), origin: text("origin").notNull(), destination: text("destination").notNull(),
  vehicleType: text("vehicle_type").notNull(), sellRate: integer("sell_rate").notNull(), detentionRate: integer("detention_rate").notNull().default(0),
  transitHours: integer("transit_hours").notNull().default(24), validFrom: text("valid_from").notNull(), validTo: text("valid_to").notNull(),
  status: text("status").notNull().default("Active"),
}, (table) => [index("idx_tms_client_contracts_lane").on(table.clientId, table.origin, table.destination, table.vehicleType)]);

export const tmsSuppliers = sqliteTable("tms_suppliers", {
  id: text("id").primaryKey(), name: text("name").notNull(), supplierType: text("supplier_type").notNull(),
  contactName: text("contact_name").notNull().default(""), phone: text("phone").notNull(), email: text("email").notNull().default(""),
  pan: text("pan").notNull().default(""), gstin: text("gstin").notNull().default(""), bankStatus: text("bank_status").notNull().default("Pending"),
  kycStatus: text("kyc_status").notNull().default("Pending"), rating: integer("rating").notNull().default(0),
  onTimeRate: integer("on_time_rate").notNull().default(0), activeVehicles: integer("active_vehicles").notNull().default(0),
  status: text("status").notNull().default("Active"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_suppliers_type_status").on(table.supplierType, table.status), index("idx_tms_suppliers_phone").on(table.phone)]);

export const tmsVehicles = sqliteTable("tms_vehicles", {
  id: text("id").primaryKey(), registrationNumber: text("registration_number").notNull().unique(), supplierId: text("supplier_id").notNull(),
  ownerName: text("owner_name").notNull(), ownerPhone: text("owner_phone").notNull(), vehicleType: text("vehicle_type").notNull(),
  capacityTonnes: integer("capacity_tonnes").notNull().default(0), currentCity: text("current_city").notNull().default(""),
  availability: text("availability").notNull().default("Available"), documentStatus: text("document_status").notNull().default("Pending"),
  driverName: text("driver_name").notNull().default(""), driverPhone: text("driver_phone").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_vehicles_supplier_availability").on(table.supplierId, table.availability)]);

export const tmsIndents = sqliteTable("tms_indents", {
  id: text("id").primaryKey(), indentNumber: text("indent_number").notNull().unique(), clientId: text("client_id").notNull(),
  clientReference: text("client_reference").notNull().default(""), origin: text("origin").notNull(), destination: text("destination").notNull(),
  vehicleType: text("vehicle_type").notNull(), material: text("material").notNull(), weightTonnes: integer("weight_tonnes").notNull().default(0),
  vehiclesRequired: integer("vehicles_required").notNull().default(1), vehiclesPlaced: integer("vehicles_placed").notNull().default(0),
  sellRate: integer("sell_rate").notNull(), reportingAt: text("reporting_at").notNull(), placementEtaHours: integer("placement_eta_hours").notNull().default(4), priority: text("priority").notNull().default("Normal"),
  status: text("status").notNull().default("Sourcing"), owner: text("owner").notNull().default("Placement Desk"),
  instructions: text("instructions").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_indents_status_reporting").on(table.status, table.reportingAt), index("idx_tms_indents_client").on(table.clientId)]);

export const tmsPlacements = sqliteTable("tms_placements", {
  id: text("id").primaryKey(), indentId: text("indent_id").notNull(), supplierId: text("supplier_id").notNull(), vehicleId: text("vehicle_id").notNull(),
  buyRate: integer("buy_rate").notNull(), advanceAmount: integer("advance_amount").notNull().default(0), sourceType: text("source_type").notNull().default("Market"),
  status: text("status").notNull().default("Confirmed"), confirmationNote: text("confirmation_note").notNull().default(""),
  placedAt: text("placed_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_placements_indent").on(table.indentId), uniqueIndex("idx_tms_placements_vehicle_indent").on(table.vehicleId, table.indentId)]);

export const tmsTrips = sqliteTable("tms_trips", {
  id: text("id").primaryKey(), tripNumber: text("trip_number").notNull().unique(), placementId: text("placement_id").notNull().unique(),
  indentId: text("indent_id").notNull(), clientId: text("client_id").notNull(), supplierId: text("supplier_id").notNull(), vehicleId: text("vehicle_id").notNull(),
  origin: text("origin").notNull(), destination: text("destination").notNull(), status: text("status").notNull().default("Vehicle assigned"),
  milestoneIndex: integer("milestone_index").notNull().default(0), eta: text("eta").notNull(), trackingStatus: text("tracking_status").notNull().default("Awaiting driver consent"),
  podStatus: text("pod_status").notNull().default("Pending"), clientAmount: integer("client_amount").notNull(), supplierAmount: integer("supplier_amount").notNull(),
  totalExpenses: integer("total_expenses").notNull().default(0), lastLocation: text("last_location").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_trips_status_updated").on(table.status, table.updatedAt)]);

export const tmsTripEvents = sqliteTable("tms_trip_events", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), eventType: text("event_type").notNull(), status: text("status").notNull(),
  location: text("location").notNull().default(""), note: text("note").notNull().default(""), occurredAt: text("occurred_at").notNull(),
  createdBy: text("created_by").notNull().default("System"),
}, (table) => [index("idx_tms_trip_events_trip_time").on(table.tripId, table.occurredAt)]);

export const tmsDocuments = sqliteTable("tms_documents", {
  id: text("id").primaryKey(), entityType: text("entity_type").notNull(), entityId: text("entity_id").notNull(), documentType: text("document_type").notNull(),
  documentNumber: text("document_number").notNull().default(""), fileName: text("file_name").notNull().default(""),
  validUntil: text("valid_until").notNull().default(""), status: text("status").notNull().default("Pending"),
  verifiedBy: text("verified_by").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_documents_entity").on(table.entityType, table.entityId), index("idx_tms_documents_status_validity").on(table.status, table.validUntil)]);

export const tmsExceptions = sqliteTable("tms_exceptions", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), category: text("category").notNull(), severity: text("severity").notNull().default("Medium"),
  summary: text("summary").notNull(), owner: text("owner").notNull().default("Control Tower"), status: text("status").notNull().default("Open"),
  dueAt: text("due_at").notNull(), resolution: text("resolution").notNull().default(""), resolvedAt: text("resolved_at").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_exceptions_status_severity").on(table.status, table.severity), index("idx_tms_exceptions_trip").on(table.tripId)]);

export const tmsTripExpenses = sqliteTable("tms_trip_expenses", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), expenseType: text("expense_type").notNull(), amount: integer("amount").notNull(),
  paidTo: text("paid_to").notNull(), paymentMode: text("payment_mode").notNull().default("UPI"), reference: text("reference").notNull().default(""),
  status: text("status").notNull().default("Recorded"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_trip_expenses_trip").on(table.tripId)]);

export const tmsClientInvoices = sqliteTable("tms_client_invoices", {
  id: text("id").primaryKey(), invoiceNumber: text("invoice_number").notNull().unique(), tripId: text("trip_id").notNull().unique(), clientId: text("client_id").notNull(),
  taxableAmount: integer("taxable_amount").notNull(), taxAmount: integer("tax_amount").notNull().default(0), totalAmount: integer("total_amount").notNull(),
  invoiceDate: text("invoice_date").notNull(), dueDate: text("due_date").notNull(), status: text("status").notNull().default("Draft"),
  receivedAmount: integer("received_amount").notNull().default(0), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_client_invoices_status_due").on(table.status, table.dueDate)]);

export const tmsSupplierBills = sqliteTable("tms_supplier_bills", {
  id: text("id").primaryKey(), billNumber: text("bill_number").notNull(), tripId: text("trip_id").notNull().unique(), supplierId: text("supplier_id").notNull(),
  billedAmount: integer("billed_amount").notNull(), approvedAmount: integer("approved_amount").notNull().default(0), advanceAdjusted: integer("advance_adjusted").notNull().default(0),
  balancePayable: integer("balance_payable").notNull().default(0), auditStatus: text("audit_status").notNull().default("Pending audit"),
  paymentStatus: text("payment_status").notNull().default("Blocked"), billDate: text("bill_date").notNull(), dueDate: text("due_date").notNull(),
  auditNote: text("audit_note").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_supplier_bills_audit_due").on(table.auditStatus, table.dueDate)]);

export const tmsPayments = sqliteTable("tms_payments", {
  id: text("id").primaryKey(), direction: text("direction").notNull(), counterpartyType: text("counterparty_type").notNull(),
  counterpartyId: text("counterparty_id").notNull(), tripId: text("trip_id").notNull().default(""), amount: integer("amount").notNull(),
  paymentMode: text("payment_mode").notNull(), reference: text("reference").notNull(), paidAt: text("paid_at").notNull(),
  status: text("status").notNull().default("Completed"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_payments_direction_date").on(table.direction, table.paidAt)]);

export const tmsBranches = sqliteTable("tms_branches", {
  id: text("id").primaryKey(), code: text("code").notNull().unique(), name: text("name").notNull(), city: text("city").notNull(),
  state: text("state").notNull().default(""), gstin: text("gstin").notNull().default(""), lrPrefix: text("lr_prefix").notNull().default("SL"),
  invoicePrefix: text("invoice_prefix").notNull().default("SL"), status: text("status").notNull().default("Active"),
});

export const tmsUsers = sqliteTable("tms_users", {
  id: text("id").primaryKey(), branchId: text("branch_id").notNull(), name: text("name").notNull(), email: text("email").notNull().unique(),
  role: text("role").notNull(), department: text("department").notNull(), approvalLimit: integer("approval_limit").notNull().default(0),
  status: text("status").notNull().default("Active"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_users_branch_role").on(table.branchId, table.role)]);

export const tmsSalesQuotes = sqliteTable("tms_sales_quotes", {
  id: text("id").primaryKey(), quoteNumber: text("quote_number").notNull().unique(), version: integer("version").notNull().default(1),
  clientId: text("client_id").notNull(), branchId: text("branch_id").notNull(), origin: text("origin").notNull(), destination: text("destination").notNull(),
  vehicleType: text("vehicle_type").notNull(), material: text("material").notNull(), quotedRate: integer("quoted_rate").notNull(),
  validityDate: text("validity_date").notNull(), transitHours: integer("transit_hours").notNull().default(24),
  status: text("status").notNull().default("Draft"), clientReference: text("client_reference").notNull().default(""),
  notes: text("notes").notNull().default(""), createdBy: text("created_by").notNull(), approvedBy: text("approved_by").notNull().default(""),
  convertedIndentId: text("converted_indent_id").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_sales_quotes_client_status").on(table.clientId, table.status, table.validityDate)]);

export const tmsVendorRfqs = sqliteTable("tms_vendor_rfqs", {
  id: text("id").primaryKey(), rfqNumber: text("rfq_number").notNull().unique(), indentId: text("indent_id").notNull(),
  branchId: text("branch_id").notNull(), closesAt: text("closes_at").notNull(), targetRate: integer("target_rate").notNull().default(0),
  invitedSupplierIds: text("invited_supplier_ids").notNull().default(""), status: text("status").notNull().default("Open"),
  awardedBidId: text("awarded_bid_id").notNull().default(""), createdBy: text("created_by").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_vendor_rfqs_indent_status").on(table.indentId, table.status)]);

export const tmsVendorBids = sqliteTable("tms_vendor_bids", {
  id: text("id").primaryKey(), rfqId: text("rfq_id").notNull(), supplierId: text("supplier_id").notNull(),
  vehicleId: text("vehicle_id").notNull().default(""), amount: integer("amount").notNull(), advanceRequested: integer("advance_requested").notNull().default(0),
  reportingAt: text("reporting_at").notNull(), status: text("status").notNull().default("Submitted"),
  sourceChannel: text("source_channel").notNull().default("Phone"), note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_vendor_bids_rfq_status").on(table.rfqId, table.status)]);

export const tmsLrDocuments = sqliteTable("tms_lr_documents", {
  id: text("id").primaryKey(), lrNumber: text("lr_number").notNull().unique(), tripId: text("trip_id").notNull().unique(),
  branchId: text("branch_id").notNull(), consignor: text("consignor").notNull(), consignee: text("consignee").notNull(),
  goodsDescription: text("goods_description").notNull(), packages: integer("packages").notNull().default(1), actualWeight: integer("actual_weight").notNull().default(0),
  chargedWeight: integer("charged_weight").notNull().default(0), invoiceNumber: text("invoice_number").notNull().default(""),
  ewayBillNumber: text("eway_bill_number").notNull().default(""), ewayValidUntil: text("eway_valid_until").notNull().default(""),
  riskType: text("risk_type").notNull().default("Owner risk"), status: text("status").notNull().default("Issued"),
  issuedAt: text("issued_at").notNull().default(sql`CURRENT_TIMESTAMP`), issuedBy: text("issued_by").notNull(),
}, (table) => [index("idx_tms_lr_documents_eway_validity").on(table.ewayValidUntil, table.status)]);

export const tmsFileAssets = sqliteTable("tms_file_assets", {
  id: text("id").primaryKey(), documentId: text("document_id").notNull(), storageKey: text("storage_key").notNull().unique(),
  fileName: text("file_name").notNull(), contentType: text("content_type").notNull(), sizeBytes: integer("size_bytes").notNull(),
  uploadedBy: text("uploaded_by").notNull(), uploadedAt: text("uploaded_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_file_assets_document").on(table.documentId)]);

export const tmsTrackingPings = sqliteTable("tms_tracking_pings", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), source: text("source").notNull(), latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(), locationText: text("location_text").notNull().default(""), speedKph: integer("speed_kph").notNull().default(0),
  heading: integer("heading").notNull().default(0), eventAt: text("event_at").notNull(), receivedAt: text("received_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_tracking_pings_trip_time").on(table.tripId, table.eventAt)]);

export const tmsAlerts = sqliteTable("tms_alerts", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), alertType: text("alert_type").notNull(), severity: text("severity").notNull().default("Medium"),
  summary: text("summary").notNull(), status: text("status").notNull().default("Open"), owner: text("owner").notNull().default("Control Tower"),
  acknowledgedAt: text("acknowledged_at").notNull().default(""), resolvedAt: text("resolved_at").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_alerts_status_severity").on(table.status, table.severity, table.createdAt)]);

export const tmsDrivers = sqliteTable("tms_drivers", {
  id: text("id").primaryKey(), name: text("name").notNull(), phone: text("phone").notNull().unique(), licenceNumber: text("licence_number").notNull().unique(),
  licenceValidUntil: text("licence_valid_until").notNull(), supplierId: text("supplier_id").notNull(), bankStatus: text("bank_status").notNull().default("Pending"),
  kycStatus: text("kyc_status").notNull().default("Pending"), rating: integer("rating").notNull().default(0), status: text("status").notNull().default("Active"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_drivers_supplier_status").on(table.supplierId, table.status)]);

export const tmsFleetCosts = sqliteTable("tms_fleet_costs", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), vehicleId: text("vehicle_id").notNull(), costType: text("cost_type").notNull(),
  quantity: text("quantity").notNull().default(""), amount: integer("amount").notNull(), odometerKm: integer("odometer_km").notNull().default(0),
  vendorName: text("vendor_name").notNull().default(""), reference: text("reference").notNull().default(""),
  status: text("status").notNull().default("Recorded"), occurredAt: text("occurred_at").notNull(),
}, (table) => [index("idx_tms_fleet_costs_trip_type").on(table.tripId, table.costType)]);

export const tmsLtlConsignments = sqliteTable("tms_ltl_consignments", {
  id: text("id").primaryKey(), consignmentNumber: text("consignment_number").notNull().unique(), clientId: text("client_id").notNull(),
  origin: text("origin").notNull(), destination: text("destination").notNull(), packages: integer("packages").notNull(),
  weightKg: integer("weight_kg").notNull(), volumeCft: integer("volume_cft").notNull().default(0), freightAmount: integer("freight_amount").notNull(),
  tripId: text("trip_id").notNull().default(""), status: text("status").notNull().default("Booked"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_ltl_consignments_status_route").on(table.status, table.origin, table.destination)]);

export const tmsEximJobs = sqliteTable("tms_exim_jobs", {
  id: text("id").primaryKey(), jobNumber: text("job_number").notNull().unique(), clientId: text("client_id").notNull(), tripId: text("trip_id").notNull().default(""),
  movementType: text("movement_type").notNull(), containerNumber: text("container_number").notNull(), containerSize: text("container_size").notNull(),
  sealNumber: text("seal_number").notNull().default(""), shippingLine: text("shipping_line").notNull().default(""), portCfs: text("port_cfs").notNull(),
  freeDays: integer("free_days").notNull().default(0), returnBy: text("return_by").notNull().default(""), status: text("status").notNull().default("Open"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_exim_jobs_status_return").on(table.status, table.returnBy)]);

export const tmsApprovalTasks = sqliteTable("tms_approval_tasks", {
  id: text("id").primaryKey(), entityType: text("entity_type").notNull(), entityId: text("entity_id").notNull(), approvalType: text("approval_type").notNull(),
  requestedAmount: integer("requested_amount").notNull().default(0), status: text("status").notNull().default("Pending"),
  requestedBy: text("requested_by").notNull(), approverRole: text("approver_role").notNull(), decisionNote: text("decision_note").notNull().default(""),
  decidedAt: text("decided_at").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_approval_tasks_status_role").on(table.status, table.approverRole, table.createdAt)]);

export const tmsAuditLog = sqliteTable("tms_audit_log", {
  id: text("id").primaryKey(), actor: text("actor").notNull(), action: text("action").notNull(), entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(), summary: text("summary").notNull(), beforeJson: text("before_json").notNull().default(""),
  afterJson: text("after_json").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_audit_log_entity_time").on(table.entityType, table.entityId, table.createdAt)]);

export const tmsIntegrationJobs = sqliteTable("tms_integration_jobs", {
  id: text("id").primaryKey(), integration: text("integration").notNull(), jobType: text("job_type").notNull(), entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(), status: text("status").notNull().default("Queued"), attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error").notNull().default(""), payloadJson: text("payload_json").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`), updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_integration_jobs_status_updated").on(table.status, table.updatedAt)]);

export const tmsCostCentres = sqliteTable("tms_cost_centres", {
  id: text("id").primaryKey(), branchId: text("branch_id").notNull(), parentId: text("parent_id").notNull().default(""),
  code: text("code").notNull().unique(), name: text("name").notNull(), department: text("department").notNull(),
  status: text("status").notNull().default("Active"),
}, (table) => [index("idx_tms_cost_centres_branch_department").on(table.branchId, table.department)]);

export const tmsTripContexts = sqliteTable("tms_trip_contexts", {
  tripId: text("trip_id").primaryKey(), branchId: text("branch_id").notNull(), costCentreId: text("cost_centre_id").notNull().default(""),
  assignmentSource: text("assignment_source").notNull().default("Operations"), updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_trip_contexts_branch_trip").on(table.branchId, table.tripId)]);

export const tmsRateCards = sqliteTable("tms_rate_cards", {
  id: text("id").primaryKey(), clientId: text("client_id").notNull(), branchId: text("branch_id").notNull(), origin: text("origin").notNull(),
  destination: text("destination").notNull(), vehicleType: text("vehicle_type").notNull(), baseFreight: integer("base_freight").notNull(),
  detentionFreeHours: integer("detention_free_hours").notNull().default(12), detentionPerHour: integer("detention_per_hour").notNull().default(0),
  loadingCharge: integer("loading_charge").notNull().default(0), unloadingCharge: integer("unloading_charge").notNull().default(0),
  fuelEscalationPct: integer("fuel_escalation_pct").notNull().default(0), effectiveFrom: text("effective_from").notNull(), effectiveTo: text("effective_to").notNull(),
  status: text("status").notNull().default("Active"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_rate_cards_client_lane").on(table.clientId, table.origin, table.destination, table.vehicleType, table.status)]);

export const tmsFinanceInvoices = sqliteTable("tms_finance_invoices", {
  id: text("id").primaryKey(), invoiceNumber: text("invoice_number").notNull().unique(), invoiceType: text("invoice_type").notNull(),
  branchId: text("branch_id").notNull(), partyType: text("party_type").notNull(), partyId: text("party_id").notNull(), invoiceDate: text("invoice_date").notNull(),
  dueDate: text("due_date").notNull(), placeOfSupply: text("place_of_supply").notNull(), gstMode: text("gst_mode").notNull().default("FCM"),
  gstRate: integer("gst_rate").notNull().default(12), taxableAmount: integer("taxable_amount").notNull(), cgstAmount: integer("cgst_amount").notNull().default(0),
  sgstAmount: integer("sgst_amount").notNull().default(0), igstAmount: integer("igst_amount").notNull().default(0), rcmAmount: integer("rcm_amount").notNull().default(0),
  tdsExpected: integer("tds_expected").notNull().default(0), roundOff: integer("round_off").notNull().default(0), totalAmount: integer("total_amount").notNull(),
  allocatedAmount: integer("allocated_amount").notNull().default(0), balanceAmount: integer("balance_amount").notNull(), status: text("status").notNull().default("Issued"),
  irn: text("irn").notNull().default(""), ackNumber: text("ack_number").notNull().default(""), qrPayload: text("qr_payload").notNull().default(""),
  notes: text("notes").notNull().default(""), createdBy: text("created_by").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_finance_invoices_party_due").on(table.partyType, table.partyId, table.status, table.dueDate), index("idx_tms_finance_invoices_branch_date").on(table.branchId, table.invoiceDate)]);

export const tmsInvoiceTrips = sqliteTable("tms_invoice_trips", {
  invoiceId: text("invoice_id").notNull(), tripId: text("trip_id").notNull(), freightAmount: integer("freight_amount").notNull(),
  detentionAmount: integer("detention_amount").notNull().default(0), supplementaryAmount: integer("supplementary_amount").notNull().default(0),
}, (table) => [uniqueIndex("idx_tms_invoice_trips_invoice_trip").on(table.invoiceId, table.tripId), index("idx_tms_invoice_trips_trip").on(table.tripId)]);

export const tmsAdjustmentNotes = sqliteTable("tms_adjustment_notes", {
  id: text("id").primaryKey(), noteNumber: text("note_number").notNull().unique(), noteType: text("note_type").notNull(), invoiceId: text("invoice_id").notNull(),
  branchId: text("branch_id").notNull(), taxableAmount: integer("taxable_amount").notNull(), gstAmount: integer("gst_amount").notNull().default(0),
  totalAmount: integer("total_amount").notNull(), reason: text("reason").notNull(), status: text("status").notNull().default("Issued"),
  issuedAt: text("issued_at").notNull(), createdBy: text("created_by").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_adjustment_notes_invoice").on(table.invoiceId, table.noteType)]);

export const tmsVouchers = sqliteTable("tms_vouchers", {
  id: text("id").primaryKey(), voucherNumber: text("voucher_number").notNull().unique(), voucherType: text("voucher_type").notNull(),
  branchId: text("branch_id").notNull(), costCentreId: text("cost_centre_id").notNull().default(""), partyType: text("party_type").notNull(),
  partyId: text("party_id").notNull(), tripId: text("trip_id").notNull().default(""), amount: integer("amount").notNull(), tdsAmount: integer("tds_amount").notNull().default(0),
  paymentMode: text("payment_mode").notNull(), accountName: text("account_name").notNull(), reference: text("reference").notNull().default(""),
  voucherDate: text("voucher_date").notNull(), status: text("status").notNull().default("Pending approval"), makerEmail: text("maker_email").notNull(),
  checkerEmail: text("checker_email").notNull().default(""), narration: text("narration").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_vouchers_party_date").on(table.partyType, table.partyId, table.voucherDate), index("idx_tms_vouchers_status_branch").on(table.status, table.branchId)]);

export const tmsPaymentAllocations = sqliteTable("tms_payment_allocations", {
  id: text("id").primaryKey(), voucherId: text("voucher_id").notNull(), invoiceId: text("invoice_id").notNull(), amount: integer("amount").notNull(),
  tdsAmount: integer("tds_amount").notNull().default(0), allocatedAt: text("allocated_at").notNull().default(sql`CURRENT_TIMESTAMP`), allocatedBy: text("allocated_by").notNull(),
}, (table) => [index("idx_tms_payment_allocations_voucher").on(table.voucherId), index("idx_tms_payment_allocations_invoice").on(table.invoiceId)]);

export const tmsDriverProfiles = sqliteTable("tms_driver_profiles", {
  driverId: text("driver_id").primaryKey(), beneficiaryName: text("beneficiary_name").notNull().default(""), bankName: text("bank_name").notNull().default(""),
  accountLast4: text("account_last4").notNull().default(""), ifsc: text("ifsc").notNull().default(""), bankVerificationRef: text("bank_verification_ref").notNull().default(""),
  pan: text("pan").notNull().default(""), aadhaarLast4: text("aadhaar_last4").notNull().default(""), licenceVerifiedAt: text("licence_verified_at").notNull().default(""),
  emergencyContact: text("emergency_contact").notNull().default(""), blacklistReason: text("blacklist_reason").notNull().default(""), updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const tmsDriverLedger = sqliteTable("tms_driver_ledger", {
  id: text("id").primaryKey(), driverId: text("driver_id").notNull(), tripId: text("trip_id").notNull().default(""), entryType: text("entry_type").notNull(),
  debit: integer("debit").notNull().default(0), credit: integer("credit").notNull().default(0), reference: text("reference").notNull(),
  entryDate: text("entry_date").notNull(), status: text("status").notNull().default("Posted"), createdBy: text("created_by").notNull(),
}, (table) => [index("idx_tms_driver_ledger_driver_date").on(table.driverId, table.entryDate)]);

export const tmsVehicleProfiles = sqliteTable("tms_vehicle_profiles", {
  vehicleId: text("vehicle_id").primaryKey(), ownershipClass: text("ownership_class").notNull().default("Market"), acquisitionDate: text("acquisition_date").notNull().default(""),
  purchaseValue: integer("purchase_value").notNull().default(0), monthlyFixedCost: integer("monthly_fixed_cost").notNull().default(0), blacklistReason: text("blacklist_reason").notNull().default(""),
  lastServiceAt: text("last_service_at").notNull().default(""), nextServiceKm: integer("next_service_km").notNull().default(0), updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_vehicle_profiles_class").on(table.ownershipClass)]);

export const tmsFuelEntries = sqliteTable("tms_fuel_entries", {
  id: text("id").primaryKey(), vehicleId: text("vehicle_id").notNull(), tripId: text("trip_id").notNull(), litres: integer("litres").notNull(),
  amount: integer("amount").notNull(), odometerKm: integer("odometer_km").notNull(), previousOdometerKm: integer("previous_odometer_km").notNull().default(0),
  distanceKm: integer("distance_km").notNull().default(0), mileageKmplX100: integer("mileage_kmpl_x100").notNull().default(0), vendorName: text("vendor_name").notNull(),
  billNumber: text("bill_number").notNull().default(""), filledAt: text("filled_at").notNull(), createdBy: text("created_by").notNull(),
}, (table) => [index("idx_tms_fuel_entries_vehicle_date").on(table.vehicleId, table.filledAt), index("idx_tms_fuel_entries_trip").on(table.tripId)]);

export const tmsFastagEntries = sqliteTable("tms_fastag_entries", {
  id: text("id").primaryKey(), vehicleId: text("vehicle_id").notNull(), tripId: text("trip_id").notNull().default(""), plazaName: text("plaza_name").notNull(),
  amount: integer("amount").notNull(), transactionAt: text("transaction_at").notNull(), providerReference: text("provider_reference").notNull().unique(),
  reconciliationStatus: text("reconciliation_status").notNull().default("Unmatched"),
}, (table) => [index("idx_tms_fastag_entries_vehicle_date").on(table.vehicleId, table.transactionAt), index("idx_tms_fastag_entries_reconciliation").on(table.reconciliationStatus)]);

export const tmsMaintenanceRecords = sqliteTable("tms_maintenance_records", {
  id: text("id").primaryKey(), vehicleId: text("vehicle_id").notNull(), recordType: text("record_type").notNull(), description: text("description").notNull(),
  odometerKm: integer("odometer_km").notNull().default(0), amount: integer("amount").notNull(), vendorName: text("vendor_name").notNull(),
  performedAt: text("performed_at").notNull(), nextDueDate: text("next_due_date").notNull().default(""), nextDueKm: integer("next_due_km").notNull().default(0),
  tyreSerial: text("tyre_serial").notNull().default(""), status: text("status").notNull().default("Completed"), createdBy: text("created_by").notNull(),
}, (table) => [index("idx_tms_maintenance_vehicle_date").on(table.vehicleId, table.performedAt), index("idx_tms_maintenance_due").on(table.nextDueDate, table.status)]);

export const tmsTrackingRules = sqliteTable("tms_tracking_rules", {
  tripId: text("trip_id").primaryKey(), originLat: text("origin_lat").notNull(), originLng: text("origin_lng").notNull(), destinationLat: text("destination_lat").notNull(),
  destinationLng: text("destination_lng").notNull(), geofenceRadiusM: integer("geofence_radius_m").notNull().default(1000), speedLimitKph: integer("speed_limit_kph").notNull().default(80),
  stoppageMinutes: integer("stoppage_minutes").notNull().default(60), routeDeviationKm: integer("route_deviation_km").notNull().default(5),
  nightStartHour: integer("night_start_hour").notNull().default(22), nightEndHour: integer("night_end_hour").notNull().default(5),
  clientNotifications: integer("client_notifications", { mode: "boolean" }).notNull().default(true), simConsent: integer("sim_consent", { mode: "boolean" }).notNull().default(false),
  provider: text("provider").notNull().default("Manual"), providerVehicleId: text("provider_vehicle_id").notNull().default(""), updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const tmsAlertActions = sqliteTable("tms_alert_actions", {
  id: text("id").primaryKey(), alertId: text("alert_id").notNull(), action: text("action").notNull(), actor: text("actor").notNull(),
  note: text("note").notNull().default(""), escalationLevel: integer("escalation_level").notNull().default(0), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_alert_actions_alert_time").on(table.alertId, table.createdAt)]);

export const tmsPublicTrackingLinks = sqliteTable("tms_public_tracking_links", {
  id: text("id").primaryKey(), tripId: text("trip_id").notNull(), tokenHash: text("token_hash").notNull().unique(), expiresAt: text("expires_at").notNull(),
  status: text("status").notNull().default("Active"), createdBy: text("created_by").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_public_tracking_links_trip_status").on(table.tripId, table.status)]);

export const tmsRolePermissions = sqliteTable("tms_role_permissions", {
  id: text("id").primaryKey(), role: text("role").notNull(), module: text("module").notNull(), canView: integer("can_view", { mode: "boolean" }).notNull().default(true),
  canCreate: integer("can_create", { mode: "boolean" }).notNull().default(false), canApprove: integer("can_approve", { mode: "boolean" }).notNull().default(false),
  canExport: integer("can_export", { mode: "boolean" }).notNull().default(false),
}, (table) => [uniqueIndex("idx_tms_role_permissions_role_module").on(table.role, table.module)]);

export const tmsPortalAccounts = sqliteTable("tms_portal_accounts", {
  id: text("id").primaryKey(), accountType: text("account_type").notNull(), partyId: text("party_id").notNull(), name: text("name").notNull(), email: text("email").notNull().unique(),
  phone: text("phone").notNull().default(""), status: text("status").notNull().default("Invited"), lastLoginAt: text("last_login_at").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_portal_accounts_party").on(table.accountType, table.partyId)]);

export const tmsReportSchedules = sqliteTable("tms_report_schedules", {
  id: text("id").primaryKey(), reportType: text("report_type").notNull(), branchId: text("branch_id").notNull().default(""), recipients: text("recipients").notNull(),
  frequency: text("frequency").notNull(), nextRunAt: text("next_run_at").notNull(), format: text("format").notNull().default("Excel"),
  status: text("status").notNull().default("Active"), createdBy: text("created_by").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_report_schedules_next_run").on(table.status, table.nextRunAt)]);

export const tmsBranchHierarchy = sqliteTable("tms_branch_hierarchy", {
  branchId: text("branch_id").primaryKey(), parentBranchId: text("parent_branch_id").notNull().default(""),
  branchLevel: text("branch_level").notNull().default("Branch"), region: text("region").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_branch_hierarchy_parent").on(table.parentBranchId, table.region)]);

export const tmsTripDrivers = sqliteTable("tms_trip_drivers", {
  tripId: text("trip_id").primaryKey(), driverId: text("driver_id").notNull(), assignedAt: text("assigned_at").notNull(),
  assignedBy: text("assigned_by").notNull(), status: text("status").notNull().default("Assigned"),
}, (table) => [index("idx_tms_trip_drivers_driver").on(table.driverId, table.assignedAt)]);

export const tmsDriverTasks = sqliteTable("tms_driver_tasks", {
  id: text("id").primaryKey(), driverId: text("driver_id").notNull(), tripId: text("trip_id").notNull(), taskType: text("task_type").notNull(),
  instructions: text("instructions").notNull().default(""), status: text("status").notNull().default("Pending"), dueAt: text("due_at").notNull(),
  response: text("response").notNull().default(""), completedAt: text("completed_at").notNull().default(""), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_tms_driver_tasks_driver_status").on(table.driverId, table.status, table.dueAt)]);

export const mailboxes = sqliteTable("mailboxes", {
  id: text("id").primaryKey(), name: text("name").notNull(), address: text("address").notNull().unique(),
  purpose: text("purpose").notNull().default(""), color: text("color").notNull().default("blue"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const mailThreads = sqliteTable("mail_threads", {
  id: text("id").primaryKey(), mailboxId: text("mailbox_id").notNull(), subject: text("subject").notNull(),
  contactName: text("contact_name").notNull().default(""), contactEmail: text("contact_email").notNull(),
  company: text("company").notNull().default(""), preview: text("preview").notNull().default(""),
  status: text("status").notNull().default("Open"), priority: text("priority").notNull().default("Normal"),
  assignedTo: text("assigned_to").notNull().default("Unassigned"), linkedType: text("linked_type").notNull().default(""),
  linkedId: text("linked_id").notNull().default(""), unreadCount: integer("unread_count").notNull().default(0),
  providerReference: text("provider_reference").notNull().default(""),
  lastMessageAt: text("last_message_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mail_threads_mailbox_updated").on(table.mailboxId, table.lastMessageAt), index("idx_mail_threads_status").on(table.status)]);

export const mailMessages = sqliteTable("mail_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }), threadId: text("thread_id").notNull(),
  direction: text("direction").notNull(), senderName: text("sender_name").notNull().default(""),
  fromEmail: text("from_email").notNull().default(""), toEmail: text("to_email").notNull().default(""),
  body: text("body").notNull(), deliveryStatus: text("delivery_status").notNull().default("Received"),
  provider: text("provider").notNull().default(""), providerMessageId: text("provider_message_id").notNull().default(""),
  deliveryError: text("delivery_error").notNull().default(""), providerEventAt: text("provider_event_at").notNull().default(""),
  createdBy: text("created_by").notNull().default("System"), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mail_messages_thread_created").on(table.threadId, table.createdAt), index("idx_mail_messages_provider_id").on(table.provider, table.providerMessageId)]);

export const mailUsers = sqliteTable("mail_users", {
  id: text("id").primaryKey(), name: text("name").notNull(), email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull().default(""), active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const mailUserMailboxes = sqliteTable("mail_user_mailboxes", {
  userId: text("user_id").notNull(), mailboxId: text("mailbox_id").notNull(),
}, (table) => [uniqueIndex("idx_mail_user_mailboxes_user_mailbox").on(table.userId, table.mailboxId), index("idx_mail_user_mailboxes_mailbox").on(table.mailboxId)]);

export const mailSessions = sqliteTable("mail_sessions", {
  id: text("id").primaryKey(), userId: text("user_id").notNull(), tokenHash: text("token_hash").notNull().unique(),
  expiresAt: text("expires_at").notNull(), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mail_sessions_user_expires").on(table.userId, table.expiresAt)]);

export const mailLoginAttempts = sqliteTable("mail_login_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }), attemptKey: text("attempt_key").notNull(),
  succeeded: integer("succeeded", { mode: "boolean" }).notNull().default(false), createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mail_login_attempts_key_created").on(table.attemptKey, table.createdAt)]);

export const mailThreadPreferences = sqliteTable("mail_thread_preferences", {
  userId: text("user_id").notNull(), threadId: text("thread_id").notNull(),
  starred: integer("starred", { mode: "boolean" }).notNull().default(false), archived: integer("archived", { mode: "boolean" }).notNull().default(false),
}, (table) => [uniqueIndex("idx_mail_thread_preferences_user_thread").on(table.userId, table.threadId)]);

export const mailProviderEvents = sqliteTable("mail_provider_events", {
  id: text("id").primaryKey(), provider: text("provider").notNull(), eventType: text("event_type").notNull(),
  providerMessageId: text("provider_message_id").notNull().default(""), payloadCreatedAt: text("payload_created_at").notNull().default(""),
  processedAt: text("processed_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mail_provider_events_message").on(table.provider, table.providerMessageId)]);
