"use client";
/* eslint-disable react/no-unescaped-entities */

import Image from "next/image";
import Link from "next/link";
import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import EnterpriseModules from "./tms-enterprise-modules";
import AdvancedModules from "./tms-advanced-modules";
import { CommandCentreV2, ContextualFilterBar, filterTmsState, OverviewDashboard, TripsTableV2, TmsFilters, UnifiedMIS } from "./tms-operations-console";

export type Row = Record<string, string | number | boolean | null> & {
  id: string | number; name: string | number | null; city: string | number | null; amount: string | number | null;
  registration_number: string | number | null; trip_number: string | number | null;
};
export type TmsState = {
  clients: Row[]; locations: Row[]; contracts: Row[]; suppliers: Row[]; vehicles: Row[];
  indents: Row[]; placements: Row[]; trips: Row[]; events: Row[]; documents: Row[];
  exceptions: Row[]; expenses: Row[]; clientInvoices: Row[]; supplierBills: Row[];
  payments: Row[]; milestones: string[];
  branches: Row[]; users: Row[]; salesQuotes: Row[]; vendorRfqs: Row[]; vendorBids: Row[];
  lrDocuments: Row[]; fileAssets: Row[]; trackingPings: Row[]; alerts: Row[]; drivers: Row[];
  fleetCosts: Row[]; ltlConsignments: Row[]; eximJobs: Row[]; approvalTasks: Row[]; auditLog: Row[]; integrationJobs: Row[];
  costCentres: Row[]; rateCards: Row[]; financeInvoices: Row[]; invoiceTrips: Row[]; adjustmentNotes: Row[];
  vouchers: Row[]; paymentAllocations: Row[]; driverProfiles: Row[]; driverLedger: Row[]; vehicleProfiles: Row[];
  fuelEntries: Row[]; fastagEntries: Row[]; maintenanceRecords: Row[]; trackingRules: Row[]; alertActions: Row[];
  publicTrackingLinks: Row[]; rolePermissions: Row[]; portalAccounts: Row[]; reportSchedules: Row[];
  branchHierarchy: Row[]; driverTrips: Row[]; driverTasks: Row[]; ageingBuckets: Row[]; supplierPerformance: Row[];
  vehicleUtilisation: Row[]; unbilledTrips: Row[]; laneProfitability: Row[]; ownerStatements: Row[];
  driverCompliance: Row[];
  tripContexts: Row[];
};

const emptyState: TmsState = {
  clients: [], locations: [], contracts: [], suppliers: [], vehicles: [], indents: [], placements: [], trips: [],
  events: [], documents: [], exceptions: [], expenses: [], clientInvoices: [], supplierBills: [], payments: [], milestones: [],
  branches: [], users: [], salesQuotes: [], vendorRfqs: [], vendorBids: [], lrDocuments: [], fileAssets: [], trackingPings: [], alerts: [], drivers: [],
  fleetCosts: [], ltlConsignments: [], eximJobs: [], approvalTasks: [], auditLog: [], integrationJobs: [],
  costCentres: [], rateCards: [], financeInvoices: [], invoiceTrips: [], adjustmentNotes: [], vouchers: [], paymentAllocations: [],
  driverProfiles: [], driverLedger: [], vehicleProfiles: [], fuelEntries: [], fastagEntries: [], maintenanceRecords: [], trackingRules: [],
  alertActions: [], publicTrackingLinks: [], rolePermissions: [], portalAccounts: [], reportSchedules: [],
  branchHierarchy: [], driverTrips: [], driverTasks: [], ageingBuckets: [], supplierPerformance: [], vehicleUtilisation: [],
  unbilledTrips: [], laneProfitability: [], ownerStatements: [],
  driverCompliance: [], tripContexts: [],
};

const noMenuFilters: TmsFilters = {};

const navigation = [
  ["COMMAND", [["overview", "OV", "Overview"], ["control", "CT", "Control tower"]]],
  ["SALES", [["quotations", "QT", "Quotations & rates"]]],
  ["DEMAND", [["indents", "IN", "Client indents"], ["placement", "PD", "Placement desk"], ["procurement", "RF", "Vendor RFQ & bids"]]],
  ["EXECUTION", [["trips", "TR", "Trips"], ["tracking", "GT", "Live tracking"], ["controltower", "AT", "Automated control tower"], ["lrdocs", "LR", "LR, E-way & POD"], ["ltlexim", "LX", "LTL & EXIM"], ["documents", "DO", "Document register"]]],
  ["NETWORK", [["parties", "CP", "Clients & suppliers"], ["vehicles", "VR", "Vehicle registry"], ["drivers", "DR", "Drivers"], ["driverworkflow", "DW", "Driver trip workflow"], ["fleetcontrol", "FL", "Fleet, fuel & FASTag"]]],
  ["ACCOUNTS", [["finance", "FN", "Billing & settlement"], ["accounting", "GST", "GST accounting engine"], ["ledgers", "LG", "Ledgers & ageing"]]],
  ["INSIGHTS", [["mis", "MIS", "Reports, exports & MIS"]]],
  ["ADMIN", [["admin", "AD", "Branches & approvals"], ["governance", "BH", "Branch hierarchy"], ["access", "RB", "Permissions & portals"], ["integrations", "API", "Integrations"]]],
] as const;

const pageTitles: Record<string, [string, string]> = {
  overview: ["EXECUTIVE SNAPSHOT", "Transport overview"],
  control: ["TRANSPORT OPERATIONS", "Operations control tower"], indents: ["CLIENT DEMAND", "Indent management"],
  placement: ["MARKET SOURCING", "Vehicle placement desk"], trips: ["EXECUTION", "Trips and tracking"],
  documents: ["COMPLIANCE", "Document control"], parties: ["MASTER DATA", "Clients and capacity suppliers"],
  vehicles: ["CAPACITY REGISTRY", "Vehicles, owners and drivers"], finance: ["FREIGHT ACCOUNTS", "Billing and settlement"],
  analytics: ["MANAGEMENT INFORMATION", "Profitability and service MIS"],
  quotations: ["SALES CONTROL", "Quotations and commercial rates"], procurement: ["VENDOR PROCUREMENT", "RFQ, bidding and award desk"],
  tracking: ["CONTROL TOWER", "Live visibility and exception alerts"], lrdocs: ["FREIGHT DOCUMENTS", "LR, e-way bill and POD workspace"],
  ltlexim: ["SPECIAL MOVEMENTS", "LTL consignments and EXIM jobs"], drivers: ["DRIVER OPERATIONS", "Driver KYC and fleet operating cost"],
  ledgers: ["FINANCE CONTROL", "Receivables, payables and ageing"], admin: ["ORGANISATION", "Branches, users, approvals and audit"],
  integrations: ["CONNECTED OPERATIONS", "External systems and processing queue"], reports: ["MANAGEMENT REPORTS", "Operational, financial and compliance exports"],
  accounting: ["FREIGHT ACCOUNTING", "GST invoices, vouchers and allocations"], fleetcontrol: ["FLEET ECONOMICS", "Ownership, fuel, toll and maintenance"],
  controltower: ["AUTOMATED VISIBILITY", "Geofences, ETA and SLA alerts"], access: ["ACCESS GOVERNANCE", "Permissions, cost centres and portal accounts"],
  schedules: ["DISTRIBUTED MIS", "Scheduled reports and management exports"],
  driverworkflow: ["DRIVER OPERATIONS", "Trip assignment and mobile tasks"], governance: ["ORGANISATION HIERARCHY", "Regions, branches and reporting structure"],
  performance: ["PERFORMANCE INTELLIGENCE", "Ageing, margins, utilisation and supplier scorecards"],
  mis: ["MANAGEMENT INFORMATION", "Reports, exports and scheduled MIS"],
};

function money(value: unknown) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));
}

function compactMoney(value: number) {
  if (Math.abs(value) >= 100000) return `${value < 0 ? "-" : ""}Rs ${Math.abs(value / 100000).toFixed(1)}L`;
  if (Math.abs(value) >= 1000) return `${value < 0 ? "-" : ""}Rs ${Math.abs(value / 1000).toFixed(0)}K`;
  return `Rs ${Math.round(value)}`;
}

function date(value: unknown, withTime = false) {
  if (!value) return "-";
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.valueOf())) return String(value);
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(parsed);
}

function countdown(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(Math.abs(milliseconds) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function statusTone(value: string) {
  const lower = value.toLowerCase();
  if (["verified", "paid", "delivered", "available", "approved", "completed", "active", "placed", "resolved", "issued"].some((word) => lower.includes(word))) return "success";
  if (["high", "critical", "expired", "blocked", "rejected", "overdue", "exception"].some((word) => lower.includes(word))) return "danger";
  if (["pending", "sourcing", "waiting", "risk", "part", "audit", "expiring"].some((word) => lower.includes(word))) return "warning";
  return "info";
}

function Status({ children }: { children: ReactNode }) {
  const value = String(children || "Pending");
  return <span className={`tms-status ${statusTone(value)}`}><i />{value}</span>;
}

function PageIntro({ eyebrow, title, note, action }: { eyebrow: string; title: string; note: string; action?: ReactNode }) {
  return <header className="tms-page-intro"><div><span>{eyebrow}</span><h2>{title}</h2><p>{note}</p></div>{action}</header>;
}

function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return <div className="tms-table-wrap"><table className="tms-table"><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

function Empty({ title, note }: { title: string; note: string }) {
  return <div className="tms-empty"><span>+</span><strong>{title}</strong><p>{note}</p></div>;
}

function Modal({ children, wide = false, onClose }: { children: ReactNode; wide?: boolean; onClose: () => void }) {
  return <div className="tms-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className={`tms-drawer ${wide ? "wide" : ""}`}>{children}</aside></div>;
}

export default function TransporterTmsApp() {
  const [data, setData] = useState<TmsState>(emptyState);
  const [active, setActive] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [filtersByMenu, setFiltersByMenu] = useState<Record<string, TmsFilters>>({});
  const [modal, setModal] = useState<string | null>(null);
  const [selectedIndent, setSelectedIndent] = useState<Row | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<Row | null>(null);

  async function refresh() {
    const response = await fetch("/api/tms", { cache: "no-store" });
    const payload = await response.json() as TmsState & { error?: string };
    if (!response.ok) throw new Error(payload.error || "Could not load TMS data");
    setData(payload);
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void refresh().catch((reason: Error) => setError(reason.message)).finally(() => setLoading(false)); }, []);

  async function act(payload: Record<string, unknown>, success: string, close = false) {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/tms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Action failed");
      await refresh();
      if (close) { setModal(null); setSelectedIndent(null); setSelectedTrip(null); }
      setToast(success); window.setTimeout(() => setToast(""), 3200);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed"); }
    finally { setBusy(false); }
  }

  const filters = filtersByMenu[active] || noMenuFilters;
  const viewData = useMemo(() => filterTmsState(data, active, filters), [active, data, filters]);
  const counts = useMemo(() => ({
    openIndents: viewData.indents.filter((row) => !["Placed", "Completed", "Cancelled"].includes(String(row.status))).length,
    openTrips: viewData.trips.filter((row) => row.status !== "Delivered").length,
    exceptions: viewData.exceptions.filter((row) => row.status !== "Resolved").length,
    docs: viewData.documents.filter((row) => ["Pending", "Expiring soon", "Expired"].includes(String(row.status))).length,
    bills: viewData.supplierBills.filter((row) => row.audit_status !== "Approved").length,
    approvals: viewData.approvalTasks.filter((row) => row.status === "Pending").length,
    alerts: viewData.alerts.filter((row) => row.status !== "Resolved").length,
    rfqs: viewData.vendorRfqs.filter((row) => row.status === "Open").length,
  }), [viewData]);

  if (loading) return <div className="tms-loader"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={180} height={60} priority /><span /><p>Opening transporter operations workspace...</p></div>;

  const title = pageTitles[active] || pageTitles.control;
  return <main className="tms-shell">
    <aside className="tms-sidebar">
      <Link href="/" className="tms-brand"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={150} height={48} priority /><span>TMS</span></Link>
      <div className="tms-tenant"><span>SL</span><p><strong>SHUN LINK Transport</strong><small>Multi-client transporter operation</small></p><b>v</b></div>
      <nav>{navigation.map(([group, items]) => <section key={group}><p>{group}</p>{items.map(([id, icon, label]) => {
        const badge = id === "indents" ? counts.openIndents : id === "trips" ? counts.openTrips : id === "documents" ? counts.docs : id === "finance" ? counts.bills : id === "admin" ? counts.approvals : id === "tracking" ? counts.alerts : id === "procurement" ? counts.rfqs : 0;
        return <button key={id} className={active === id ? "active" : ""} onClick={() => setActive(id)}><i>{icon}</i><span>{label}</span>{badge > 0 && <em>{badge}</em>}</button>;
      })}</section>)}</nav>
      <div className="tms-sidebar-foot"><span className="tms-live-dot" /><p><strong>Operations database online</strong><small>{data.clients.length} clients - {data.suppliers.length} capacity suppliers</small></p></div>
    </aside>
    <section className="tms-main">
      <header className="tms-topbar"><div><p>{title[0]}</p><h1>{title[1]}</h1></div><label className="tms-search"><span>Q</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search indent, trip, LR or vehicle" /></label><div className="tms-top-actions"><button className="tms-icon" aria-label="Open exceptions" onClick={() => setActive("control")}>{counts.exceptions}</button><button className="tms-primary" onClick={() => setModal("indent")}>+ New client indent</button></div></header>
      <ContextualFilterBar active={active} data={data} filters={filters} onChange={(next) => setFiltersByMenu((current) => ({ ...current, [active]: next }))} />
      {error && <div className="tms-alert"><strong>Action needed</strong><span>{error}</span><button onClick={() => setError("")}>x</button></div>}
      {active === "overview" && <OverviewDashboard data={viewData} go={setActive} />}
      {active === "control" && <CommandCentreV2 data={viewData} openIndent={(row) => setSelectedIndent(row)} openTrip={(row) => setSelectedTrip(row)} go={setActive} />}
      {active === "__legacy_control" && <ControlTower data={viewData} counts={counts} openIndent={(row) => setSelectedIndent(row)} openTrip={(row) => setSelectedTrip(row)} go={setActive} />}
      {active === "indents" && <Indents data={viewData} query={search} onNew={() => setModal("indent")} onOpen={setSelectedIndent} />}
      {active === "placement" && <PlacementDesk data={viewData} onOpen={setSelectedIndent} onAddSupplier={() => setModal("supplier")} />}
      {active === "trips" && <TripsTableV2 data={viewData} query={search} onOpen={setSelectedTrip} />}
      {active === "__legacy_trips" && <Trips data={viewData} query={search} onOpen={setSelectedTrip} />}
      {active === "documents" && <Documents data={viewData} busy={busy} onAdd={(payload) => void act({ action: "addDocument", ...payload }, "Document record saved")} />}
      {active === "parties" && <Parties data={viewData} onAddClient={() => setModal("client")} onAddSupplier={() => setModal("supplier")} />}
      {active === "vehicles" && <Vehicles data={viewData} onAdd={() => setModal("vehicle")} />}
      {active === "finance" && <Finance data={viewData} busy={busy} onAct={act} />}
      {active === "analytics" && <Analytics data={viewData} />}
      {active === "mis" && <UnifiedMIS data={viewData} busy={busy} act={act} />}
      <EnterpriseModules active={active} data={viewData} busy={busy} act={act} refresh={refresh} setError={setError} setToast={setToast} />
      <AdvancedModules active={active} data={viewData} busy={busy} act={act} refresh={refresh} setError={setError} setToast={setToast} />
    </section>
    {selectedIndent && <PlacementDrawer indent={selectedIndent} data={data} defaultBranchId={filters.branchId} busy={busy} onClose={() => setSelectedIndent(null)} onPlace={(payload) => act({ action: "placeVehicle", indentId: selectedIndent.id, ...payload }, "Vehicle placed and trip created", true)} />}
    {selectedTrip && <TripDrawer trip={selectedTrip} data={data} busy={busy} onClose={() => setSelectedTrip(null)} onAct={act} />}
    {modal === "indent" && <IndentModal data={data} busy={busy} onClose={() => setModal(null)} onSubmit={(payload) => void act({ action: "createIndent", ...payload }, "Client indent created", true)} />}
    {modal === "client" && <ClientModal busy={busy} onClose={() => setModal(null)} onSubmit={(payload) => void act({ action: "createClient", ...payload }, "Client added", true)} />}
    {modal === "supplier" && <SupplierModal busy={busy} onClose={() => setModal(null)} onSubmit={(payload) => void act({ action: "createSupplier", ...payload }, "Capacity supplier added", true)} />}
    {modal === "vehicle" && <VehicleModal data={data} busy={busy} onClose={() => setModal(null)} onSubmit={(payload) => void act({ action: "createVehicle", ...payload }, "Vehicle registered", true)} />}
    {toast && <div className="tms-toast"><b>OK</b>{toast}</div>}
  </main>;
}

function ControlTower({ data, counts, openIndent, openTrip, go }: { data: TmsState; counts: Record<string, number>; openIndent: (row: Row) => void; openTrip: (row: Row) => void; go: (page: string) => void }) {
  const margin = data.trips.reduce((sum, trip) => sum + Number(trip.client_amount) - Number(trip.supplier_amount) - Number(trip.total_expenses), 0);
  return <div className="tms-view"><section className="tms-hero"><div><span className="tms-kicker">MULTI-CLIENT TRANSPORT CONTROL - LIVE</span><h2>From client indent to market vehicle, delivery and final settlement.</h2><p>{data.clients.length} clients - {data.suppliers.length} owners and brokers - {data.trips.length} active records - one operational truth</p></div><div className="tms-hero-actions"><button onClick={() => go("placement")}>Open placement desk</button><button onClick={() => go("trips")}>Track all trips -&gt;</button></div></section>
    <section className="tms-kpis"><article><span>Vehicles to place</span><strong>{counts.openIndents}</strong><small>Client demand awaiting capacity</small></article><article><span>Trips in execution</span><strong>{counts.openTrips}</strong><small>{data.trips.filter((row) => row.tracking_status === "Live - moving").length} live and moving</small></article><article className="attention"><span>Open exceptions</span><strong>{counts.exceptions}</strong><small>Operational SLA intervention</small></article><article><span>Document attention</span><strong>{counts.docs}</strong><small>KYC, vehicle or trip records</small></article><article className="dark"><span>Projected gross margin</span><strong>{compactMoney(margin)}</strong><small>After supplier cost and trip expense</small></article></section>
    <section className="tms-dashboard-grid"><article className="tms-panel"><header><div><span>TRIP VISIBILITY</span><h3>Movements requiring control</h3></div><button onClick={() => go("trips")}>All trips -&gt;</button></header><div className="tms-trip-list">{data.trips.slice(0, 5).map((trip) => <button key={String(trip.id)} onClick={() => openTrip(trip)}><span className="tms-route-mark">{String(trip.trip_number).slice(-2)}</span><p><strong>{trip.origin} -&gt; {trip.destination}</strong><small>{trip.trip_number} - {trip.client_name} - {trip.registration_number}</small></p><div><Status>{trip.status}</Status><small>{trip.supplier_name}</small></div><b className={data.exceptions.some((item) => item.trip_id === trip.id && item.status !== "Resolved") ? "tms-exception-flag" : "tms-ok-flag"}>{data.exceptions.some((item) => item.trip_id === trip.id && item.status !== "Resolved") ? "Exception" : "On plan"}</b></button>)}</div></article>
      <article className="tms-panel tms-exception-panel"><header><div><span>PLACEMENT QUEUE</span><h3>Client indents needing vehicles</h3></div></header>{data.indents.filter((row) => !["Placed", "Completed", "Cancelled"].includes(String(row.status))).slice(0, 5).map((row, index) => <button key={String(row.id)} onClick={() => openIndent(row)}><i className={row.priority === "Urgent" ? "high" : ""}>{index + 1}</i><p><strong>{row.origin} -&gt; {row.destination}</strong><small>{row.client_name} - {row.vehicle_type} - {Number(row.vehicles_required) - Number(row.vehicles_placed)} remaining</small></p><span>{date(row.reporting_at, true)}</span></button>)}</article></section></div>;
}

function Indents({ data, query, onNew, onOpen }: { data: TmsState; query: string; onNew: () => void; onOpen: (row: Row) => void }) {
  const rows = data.indents.filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()));
  return <div className="tms-view"><PageIntro eyebrow="CLIENT INDENT REGISTER" title="Demand received from all clients" note="Capture the client's requirement, committed sell rate and placement SLA before sourcing starts." action={<button className="tms-primary" onClick={onNew}>+ Capture indent</button>} /><article className="tms-panel"><Table headers={["Indent / Client ref", "Client", "Lane", "Requirement", "Reporting", "Placement ETA", "Placement", "Sell rate", "Status"]}>{rows.map((row) => <tr key={String(row.id)} onClick={() => onOpen(row)}><td><strong>{row.indent_number}</strong><small>{row.client_reference || "No client reference"}</small></td><td><strong>{row.client_name}</strong><small>{row.material}</small></td><td>{row.origin} -&gt; {row.destination}</td><td><strong>{row.vehicle_type}</strong><small>{row.weight_tonnes} MT</small></td><td>{date(row.reporting_at, true)}</td><td><strong>{row.placement_eta_hours} hr</strong><small>Due {date(row.placement_deadline_at, true)}</small></td><td>{row.vehicles_placed} / {row.vehicles_required}</td><td><strong>{money(row.sell_rate)}</strong></td><td><Status>{row.status}</Status></td></tr>)}</Table></article></div>;
}

function PlacementDesk({ data, onOpen, onAddSupplier }: { data: TmsState; onOpen: (row: Row) => void; onAddSupplier: () => void }) {
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  const open = data.indents.filter((row) => !["Placed", "Completed", "Cancelled"].includes(String(row.status)));
  return <div className="tms-view"><PageIntro eyebrow="MARKET CAPACITY SOURCING" title="Place vehicles against client indents" note="Compare direct owners, market brokers and fleet vendors while protecting rate and documentation controls." action={<button className="tms-primary" onClick={onAddSupplier}>+ Add owner / broker</button>} /><section className="tms-procurement-grid">{open.map((indent) => {
    const candidates = data.vehicles.filter((vehicle) => vehicle.availability === "Available" && vehicle.vehicle_type === indent.vehicle_type);
    const deadline = new Date(String(indent.placement_deadline_at)).valueOf();
    const remaining = deadline - clock;
    const overdue = Number(indent.vehicles_placed) < Number(indent.vehicles_required) && Number.isFinite(deadline) && remaining <= 0;
    return <article key={String(indent.id)} className={`tms-placement-card ${overdue ? "overdue" : ""}`}><header><span>{indent.indent_number}</span><Status>{overdue ? "Placement overdue" : indent.priority}</Status></header><h3>{indent.origin} <b>-&gt;</b> {indent.destination}</h3><p>{indent.client_name} - {indent.material}</p><div className={`tms-placement-timer ${overdue ? "overdue" : ""}`}><div><small>{overdue ? "PLACEMENT ETA BREACHED BY" : "VEHICLE PLACEMENT ETA"}</small><strong>{countdown(remaining)}</strong></div><span>{indent.placement_eta_hours} hr SLA<small>Deadline {date(indent.placement_deadline_at, true)}</small></span></div><div className="tms-bid-metrics"><span><small>Need</small><strong>{Number(indent.vehicles_required) - Number(indent.vehicles_placed)} vehicle</strong></span><span><small>Market matches</small><strong>{candidates.length}</strong></span><span><small>Client rate</small><strong>{compactMoney(Number(indent.sell_rate))}</strong></span></div><footer className="tms-bid-foot"><p><strong>{indent.vehicle_type}</strong><small>Report {date(indent.reporting_at, true)}</small></p><button onClick={() => onOpen(indent)}>Source and place -&gt;</button></footer></article>;
  })}{!open.length && <Empty title="Placement queue is clear" note="New client indents will appear here." />}</section></div>;
}

function Trips({ data, query, onOpen }: { data: TmsState; query: string; onOpen: (row: Row) => void }) {
  const rows = data.trips.filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()));
  return <div className="tms-view"><PageIntro eyebrow="TRIP EXECUTION" title="Placed vehicles and movement control" note="Run reporting, loading, dispatch, tracking, delivery and POD from one trip file." /><section className="tms-trip-cards">{rows.map((trip) => {
    const progress = data.milestones.length > 1 ? Number(trip.milestone_index) / (data.milestones.length - 1) * 100 : 0;
    const margin = Number(trip.client_amount) - Number(trip.supplier_amount) - Number(trip.total_expenses);
    return <article key={String(trip.id)}><header><p><span>{trip.trip_number} - {trip.indent_number}</span><strong>{trip.origin} -&gt; {trip.destination}</strong><small>{trip.client_name} - sourced via {trip.supplier_name} ({trip.supplier_type})</small></p><Status>{trip.status}</Status></header><div className="tms-trip-facts"><span><small>Vehicle / driver</small><strong>{trip.registration_number} - {trip.driver_name}</strong></span><span><small>Last update</small><strong>{trip.last_location || "Awaiting ping"}</strong></span><span><small>ETA</small><strong>{date(trip.eta, true)}</strong></span><span><small>Trip contribution</small><strong>{money(margin)}</strong></span></div><div className="tms-progress"><span style={{ width: `${progress}%` }} /></div><div className="tms-milestones">{data.milestones.map((name, index) => <span className={index <= Number(trip.milestone_index) ? "done" : ""} key={name}>{name}</span>)}</div><footer><div><Status>{trip.pod_status}</Status></div><button className="primary" onClick={() => onOpen(trip)}>Open trip file</button></footer></article>;
  })}</section></div>;
}

function Documents({ data, busy, onAdd }: { data: TmsState; busy: boolean; onAdd: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; onAdd(Object.fromEntries(new FormData(form).entries())); form.reset(); }
  return <div className="tms-view"><PageIntro eyebrow="DOCUMENT CONTROL" title="Owner, broker, vehicle and trip documentation" note="Maintain supplier KYC, RC, insurance, permits, driver documents, LR, e-way bill and POD." /><section className="tms-compliance-layout"><article className="tms-panel"><Table headers={["Entity", "Document", "Number / file", "Valid until", "Verification"]}>{data.documents.map((item) => <tr key={String(item.id)}><td><strong>{item.entity_type}</strong><small>{item.entity_id}</small></td><td>{item.document_type}</td><td><strong>{item.document_number || "-"}</strong><small>{item.file_name || "Metadata record"}</small></td><td>{date(item.valid_until)}</td><td><Status>{item.status}</Status></td></tr>)}</Table></article><form className="tms-side-form" onSubmit={submit}><span>ADD DOCUMENT RECORD</span><h3>Verify an operating document</h3><label>Entity type<select name="entityType"><option>Supplier</option><option>Vehicle</option><option>Driver</option><option>Trip</option></select></label><label>Entity ID<input name="entityId" required placeholder="SUP-... / VEH-... / TRP-..." /></label><label>Document<select name="documentType"><option>PAN</option><option>GSTIN</option><option>Cancelled cheque</option><option>RC</option><option>Insurance</option><option>Permit</option><option>Fitness</option><option>PUC</option><option>Driving licence</option><option>LR</option><option>E-Way Bill</option><option>POD</option></select></label><label>Document number<input name="documentNumber" /></label><label>File name<input name="fileName" placeholder="uploaded-file.pdf" /></label><label>Valid until<input name="validUntil" type="date" /></label><label>Status<select name="status"><option>Verified</option><option>Pending</option><option>Expiring soon</option><option>Expired</option></select></label><label>Verified by<input name="verifiedBy" defaultValue="Admin" /></label><button className="tms-primary" disabled={busy}>Save document</button></form></section></div>;
}

function Parties({ data, onAddClient, onAddSupplier }: { data: TmsState; onAddClient: () => void; onAddSupplier: () => void }) {
  return <div className="tms-view"><PageIntro eyebrow="COMMERCIAL AND CAPACITY MASTER" title="Clients, vehicle owners and market brokers" note="Keep the parties who give business separate from the parties who supply capacity." action={<div className="tms-page-actions"><button onClick={onAddClient}>+ Client</button><button className="tms-primary" onClick={onAddSupplier}>+ Owner / broker</button></div>} /><section className="tms-master-columns"><article className="tms-panel"><header><div><span>CLIENT ACCOUNTS</span><h3>Indent-giving customers</h3></div></header>{data.clients.map((client) => <div className="tms-party-row" key={String(client.id)}><i>{String(client.code).slice(0, 2)}</i><p><strong>{client.name}</strong><small>{client.contact_name} - {client.phone}</small></p><span><strong>{client.credit_days} days</strong><small>{data.indents.filter((row) => row.client_id === client.id).length} indents</small></span><Status>{client.status}</Status></div>)}</article><article className="tms-panel"><header><div><span>CAPACITY SUPPLIERS</span><h3>Owners, brokers and fleet vendors</h3></div></header>{data.suppliers.map((supplier) => <div className="tms-party-row" key={String(supplier.id)}><i>{String(supplier.name).slice(0, 2).toUpperCase()}</i><p><strong>{supplier.name}</strong><small>{supplier.supplier_type} - {supplier.phone}</small></p><span><strong>{supplier.on_time_rate}% OTIF</strong><small>{supplier.active_vehicles} vehicles</small></span><Status>{supplier.kyc_status}</Status></div>)}</article></section></div>;
}

function Vehicles({ data, onAdd }: { data: TmsState; onAdd: () => void }) {
  return <div className="tms-view"><PageIntro eyebrow="VEHICLE AND OWNER REGISTRY" title="Market vehicles with ownership and document status" note="A reusable operating record for every placed truck, even when supplied through a broker." action={<button className="tms-primary" onClick={onAdd}>+ Register vehicle</button>} /><section className="tms-vehicle-registry">{data.vehicles.map((vehicle) => <article key={String(vehicle.id)}><header><strong>{vehicle.registration_number}</strong><Status>{vehicle.availability}</Status></header><h3>{vehicle.vehicle_type} - {vehicle.capacity_tonnes} MT</h3><p>Owner: {vehicle.owner_name} - {vehicle.owner_phone}</p><div><span><small>Supplier</small><strong>{vehicle.supplier_name}</strong></span><span><small>Driver</small><strong>{vehicle.driver_name || "Not assigned"}</strong></span><span><small>Current city</small><strong>{vehicle.current_city || "Unknown"}</strong></span></div><footer><Status>{vehicle.document_status}</Status><small>{vehicle.supplier_type}</small></footer></article>)}</section></div>;
}

function Finance({ data, busy, onAct }: { data: TmsState; busy: boolean; onAct: (payload: Record<string, unknown>, success: string, close?: boolean) => Promise<void> }) {
  const receivable = data.clientInvoices.reduce((sum, row) => sum + Number(row.total_amount) - Number(row.received_amount), 0);
  const payable = data.supplierBills.reduce((sum, row) => sum + Number(row.balance_payable), 0);
  const projected = data.trips.reduce((sum, row) => sum + Number(row.client_amount) - Number(row.supplier_amount) - Number(row.total_expenses), 0);
  return <div className="tms-view"><PageIntro eyebrow="FREIGHT ACCOUNTING" title="Client billing and supplier settlement" note="Match sell rate, buy rate, advances, POD, expenses and bills before money moves." /><section className="tms-finance-summary"><article><span>Client receivables</span><strong>{compactMoney(receivable)}</strong><small>{data.clientInvoices.filter((row) => row.status !== "Paid").length} open invoices</small></article><article><span>Supplier payables</span><strong>{compactMoney(payable)}</strong><small>{data.supplierBills.filter((row) => row.payment_status !== "Paid").length} open bills</small></article><article className="margin"><span>Projected contribution</span><strong>{compactMoney(projected)}</strong><small>Sell less buy and trip expenses</small></article><article><span>Bills pending audit</span><strong>{data.supplierBills.filter((row) => row.audit_status !== "Approved").length}</strong><small>Rate, POD and advance match</small></article></section><div className="tms-finance-grid"><article className="tms-panel"><header><div><span>CLIENT RECEIVABLES</span><h3>Tax invoices</h3></div></header><Table headers={["Invoice", "Client / Trip", "Total", "Received", "Due", "Status", ""]}>{data.clientInvoices.map((row) => <tr key={String(row.id)}><td><strong>{row.invoice_number}</strong><small>{date(row.invoice_date)}</small></td><td><strong>{row.client_name}</strong><small>{row.trip_number}</small></td><td>{money(row.total_amount)}</td><td>{money(row.received_amount)}</td><td>{date(row.due_date)}</td><td><Status>{row.status}</Status></td><td>{row.status !== "Paid" && <button className="tms-row-action" disabled={busy} onClick={() => void onAct({ action: "recordPayment", direction: "Inbound", counterpartyType: "Client", counterpartyId: row.client_id, tripId: row.trip_id, amount: Number(row.total_amount) - Number(row.received_amount), paymentMode: "Bank transfer", reference: `Receipt ${row.invoice_number}`, invoiceId: row.id }, "Client receipt recorded")}>Receive</button>}</td></tr>)}</Table></article><article className="tms-panel"><header><div><span>SUPPLIER PAYABLES</span><h3>Owner and broker bills</h3></div></header><Table headers={["Bill", "Supplier / Trip", "Billed", "Advance", "Balance", "Audit", ""]}>{data.supplierBills.map((row) => <tr key={String(row.id)}><td><strong>{row.bill_number}</strong><small>{date(row.bill_date)}</small></td><td><strong>{row.supplier_name}</strong><small>{row.trip_number}</small></td><td>{money(row.billed_amount)}</td><td>{money(row.advance_adjusted)}</td><td><strong>{money(row.balance_payable)}</strong></td><td><Status>{row.audit_status}</Status></td><td>{row.audit_status !== "Approved" ? <button className="tms-row-action" disabled={busy} onClick={() => void onAct({ action: "auditSupplierBill", id: row.id, approvedAmount: row.billed_amount }, "Supplier bill audited")}>Audit</button> : row.payment_status !== "Paid" && <button className="tms-row-action" disabled={busy} onClick={() => void onAct({ action: "recordPayment", direction: "Outbound", counterpartyType: "Supplier", counterpartyId: row.supplier_id, tripId: row.trip_id, amount: row.balance_payable, paymentMode: "Bank transfer", reference: `Settlement ${row.bill_number}`, supplierBillId: row.id }, "Supplier settlement recorded")}>Pay</button>}</td></tr>)}</Table></article>{!data.clientInvoices.length && !data.supplierBills.length && <article className="tms-panel"><Empty title="No accounting documents yet" note="Open a delivered trip file to create the client invoice and supplier bill." /></article>}</div></div>;
}

function Analytics({ data }: { data: TmsState }) {
  const revenue = data.trips.reduce((sum, row) => sum + Number(row.client_amount), 0);
  const capacity = data.trips.reduce((sum, row) => sum + Number(row.supplier_amount), 0);
  const expense = data.trips.reduce((sum, row) => sum + Number(row.total_expenses), 0);
  const margin = revenue - capacity - expense;
  const clients = data.clients.map((client) => ({ client, trips: data.trips.filter((trip) => trip.client_id === client.id) })).sort((a, b) => b.trips.length - a.trips.length);
  return <div className="tms-view"><PageIntro eyebrow="TRANSPORTER MIS" title="Client, lane, supplier and margin performance" note="Management visibility across placement success, service quality and trip economics." /><section className="tms-analytics-grid"><article className="tms-score-card"><span>Booked client revenue</span><strong>{compactMoney(revenue)}</strong><div><i style={{ width: "100%" }} /></div><small>Across {data.trips.length} placed trips</small></article><article className="tms-score-card"><span>Market capacity cost</span><strong>{compactMoney(capacity + expense)}</strong><div><i style={{ width: `${revenue ? Math.min(100, (capacity + expense) / revenue * 100) : 0}%` }} /></div><small>Including {compactMoney(expense)} trip expense</small></article><article className="tms-score-card"><span>Projected gross contribution</span><strong>{compactMoney(margin)}</strong><div><i style={{ width: `${revenue ? Math.max(0, margin / revenue * 100) : 0}%` }} /></div><small>{revenue ? Math.round(margin / revenue * 100) : 0}% of client revenue</small></article></section><section className="tms-analytics-split"><article className="tms-panel"><header><div><span>CLIENT MIX</span><h3>Business by client</h3></div></header>{clients.map(({ client, trips }, index) => <div className="tms-lane-analytics" key={String(client.id)}><span>0{index + 1}</span><p><strong>{client.name}</strong><small>{trips.length} placed trips</small></p><div><i style={{ width: `${data.trips.length ? trips.length / data.trips.length * 100 : 0}%` }} /></div><b>{compactMoney(trips.reduce((sum, trip) => sum + Number(trip.client_amount), 0))}</b></div>)}</article><article className="tms-panel"><header><div><span>SUPPLIER SCORECARD</span><h3>Owner and broker performance</h3></div></header>{data.suppliers.map((supplier) => <div className="tms-score-row" key={String(supplier.id)}><i>{String(supplier.name).slice(0, 2).toUpperCase()}</i><p><strong>{supplier.name}</strong><small>{supplier.supplier_type}</small></p><span>{supplier.on_time_rate}%<small>OTIF</small></span><b>{Number(supplier.rating) / 10}</b></div>)}</article></section></div>;
}

function PlacementDrawer({ indent, data, defaultBranchId, busy, onClose, onPlace }: { indent: Row; data: TmsState; defaultBranchId: string; busy: boolean; onClose: () => void; onPlace: (payload: Record<string, unknown>) => Promise<void> }) {
  const [supplierId, setSupplierId] = useState("");
  const [branchId, setBranchId] = useState(defaultBranchId || (/pune/i.test(String(indent.origin)) ? "BR-PUN" : /jaipur/i.test(String(indent.origin)) ? "BR-JAI" : "BR-HO"));
  const supplier = data.suppliers.find((row) => row.id === supplierId);
  const vehicles = data.vehicles.filter((row) => row.supplier_id === supplierId && row.availability === "Available" && row.vehicle_type === indent.vehicle_type);
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void onPlace(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <Modal onClose={onClose}><header className="tms-drawer-head"><div><span>{indent.indent_number} - {indent.client_name}</span><h2>{indent.origin} -&gt; {indent.destination}</h2><p>{indent.vehicle_type} - {indent.material} - Report {date(indent.reporting_at, true)}</p></div><button onClick={onClose}>x</button></header><div className="tms-drawer-body"><section className="tms-commercial-strip"><span><small>Client sell rate</small><strong>{money(indent.sell_rate)}</strong></span><span><small>Vehicles needed</small><strong>{Number(indent.vehicles_required) - Number(indent.vehicles_placed)}</strong></span><span><small>Reporting SLA</small><strong>{date(indent.reporting_at, true)}</strong></span><Status>{indent.status}</Status></section><form className="tms-modal-form tms-embedded-form" onSubmit={submit}><label>Operating branch<select name="branchId" required value={branchId} onChange={(event) => setBranchId(event.target.value)}><option value="">Select branch</option>{data.branches.filter((row) => row.status === "Active").map((row) => <option key={String(row.id)} value={String(row.id)}>{row.code} - {row.name}</option>)}</select></label><label>Cost centre<select name="costCentreId" defaultValue=""><option value="">Branch operations default</option>{data.costCentres.filter((row) => row.branch_id === branchId && row.status === "Active").map((row) => <option key={String(row.id)} value={String(row.id)}>{row.code} - {row.name}</option>)}</select></label><label className="wide">Capacity source<select name="supplierId" required value={supplierId} onChange={(event) => setSupplierId(event.target.value)}><option value="">Select direct owner, broker or fleet vendor</option>{data.suppliers.filter((row) => row.status === "Active").map((row) => <option key={String(row.id)} value={String(row.id)}>{row.name} - {row.supplier_type} - KYC {row.kyc_status}</option>)}</select></label><label className="wide">Available matching vehicle<select name="vehicleId" required defaultValue=""><option value="">Select verified available vehicle</option>{vehicles.map((row) => <option key={String(row.id)} value={String(row.id)}>{row.registration_number} - {row.owner_name} - {row.driver_name}</option>)}</select>{supplier && <small className="tms-field-note">{supplier.name}: KYC {supplier.kyc_status}, {supplier.on_time_rate}% on-time performance</small>}</label><label>Agreed buy rate<input name="buyRate" type="number" min="1" required /></label><label>Advance paid now<input name="advanceAmount" type="number" min="0" defaultValue="0" /></label><label>Payment mode<select name="paymentMode"><option>UPI</option><option>Bank transfer</option><option>Cash</option></select></label><label>Advance reference<input name="reference" placeholder="UTR / UPI reference" /></label><label>Expected arrival<input name="eta" type="datetime-local" /></label><label>Source type<select name="sourceType" value={String(supplier?.supplier_type || "Market broker")} readOnly><option>Direct owner</option><option>Market broker</option><option>Fleet vendor</option></select></label><label className="wide">Placement confirmation<textarea name="confirmationNote" placeholder="Who confirmed, agreed terms, reporting commitment" /></label><footer><button type="button" onClick={onClose}>Cancel</button><button className="tms-primary" disabled={busy}>{busy ? "Placing..." : "Confirm placement and open trip"}</button></footer></form></div></Modal>;
}

function TripDrawer({ trip, data, busy, onClose, onAct }: { trip: Row; data: TmsState; busy: boolean; onClose: () => void; onAct: (payload: Record<string, unknown>, success: string) => Promise<void> }) {
  const events = data.events.filter((row) => row.trip_id === trip.id);
  const docs = data.documents.filter((row) => row.entity_type === "Trip" && row.entity_id === trip.id);
  const exceptions = data.exceptions.filter((row) => row.trip_id === trip.id);
  const expenses = data.expenses.filter((row) => row.trip_id === trip.id);
  const invoice = data.clientInvoices.find((row) => row.trip_id === trip.id);
  const bill = data.supplierBills.find((row) => row.trip_id === trip.id);
  function formAction(event: FormEvent<HTMLFormElement>, action: string, success: string) { event.preventDefault(); const form = event.currentTarget; void onAct({ action, tripId: trip.id, ...Object.fromEntries(new FormData(form).entries()) }, success).then(() => form.reset()); }
  const contribution = Number(trip.client_amount) - Number(trip.supplier_amount) - Number(trip.total_expenses);
  return <Modal wide onClose={onClose}><header className="tms-drawer-head"><div><span>{trip.trip_number} - {trip.client_name}</span><h2>{trip.origin} -&gt; {trip.destination}</h2><p>{trip.registration_number} - {trip.driver_name} ({trip.driver_phone}) - supplied by {trip.supplier_name}</p></div><Status>{trip.status}</Status><button onClick={onClose}>x</button></header><div className="tms-drawer-body tms-trip-drawer"><section><section className="tms-commercial-strip"><span><small>Client amount</small><strong>{money(trip.client_amount)}</strong></span><span><small>Supplier amount</small><strong>{money(trip.supplier_amount)}</strong></span><span><small>Trip expense</small><strong>{money(trip.total_expenses)}</strong></span><Status>{contribution >= 0 ? `Margin ${money(contribution)}` : `Loss ${money(Math.abs(contribution))}`}</Status></section><h3 className="tms-subtitle">Trip timeline</h3><div className="tms-timeline">{events.map((row) => <article key={String(row.id)}><i /><div><span>{row.event_type}</span><strong>{row.status}</strong><p>{row.note}</p><small>{row.location || "Location not recorded"} - {date(row.occurred_at, true)} - {row.created_by}</small></div></article>)}</div></section><aside>{trip.status !== "Delivered" && <form className="tms-side-form compact" onSubmit={(event) => formAction(event, "advanceTrip", "Trip milestone advanced")}><span>NEXT MILESTONE</span><h3>{data.milestones[Number(trip.milestone_index) + 1]}</h3><label>Location<input name="location" defaultValue={String(trip.last_location || "")} /></label><label>Operations note<input name="note" /></label><button className="tms-primary" disabled={busy}>Confirm milestone</button></form>}<form className="tms-side-form compact" onSubmit={(event) => formAction(event, "createException", "Operational exception opened")}><span>RAISE EXCEPTION</span><label>Category<select name="category"><option>Delay</option><option>Detention</option><option>Breakdown</option><option>Tracking loss</option><option>Document gap</option><option>Damage</option></select></label><label>Severity<select name="severity"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label><label>Summary<textarea name="summary" required /></label><button className="tms-primary" disabled={busy}>Open exception</button></form><form className="tms-side-form compact" onSubmit={(event) => formAction(event, "addTripExpense", "Trip expense recorded")}><span>RECORD EXPENSE</span><label>Type<select name="expenseType"><option>Driver allowance</option><option>Toll</option><option>Loading</option><option>Unloading</option><option>Detention</option><option>Repair</option><option>Other</option></select></label><label>Amount<input name="amount" type="number" min="1" required /></label><label>Paid to<input name="paidTo" required /></label><label>Reference<input name="reference" /></label><button className="tms-primary" disabled={busy}>Record expense</button></form></aside><section className="tms-drawer-wide"><h3 className="tms-subtitle">Documents, exceptions and accounts</h3><div className="tms-mini-records">{docs.map((row) => <article key={String(row.id)}><Status>{row.status}</Status><strong>{row.document_type}</strong><small>{row.document_number || row.file_name || "Recorded"}</small></article>)}{exceptions.map((row) => <article key={String(row.id)}><Status>{row.status}</Status><strong>{row.category} - {row.severity}</strong><small>{row.summary}</small>{row.status !== "Resolved" && <button disabled={busy} onClick={() => { const resolution = window.prompt("Resolution note"); if (resolution) void onAct({ action: "resolveException", id: row.id, resolution }, "Exception resolved"); }}>Resolve</button>}</article>)}{expenses.map((row) => <article key={String(row.id)}><Status>{row.status}</Status><strong>{row.expense_type} - {money(row.amount)}</strong><small>{row.paid_to} - {row.reference}</small></article>)}<article><Status>{invoice ? invoice.status : "Not invoiced"}</Status><strong>Client invoice</strong><small>{invoice ? `${invoice.invoice_number} - ${money(invoice.total_amount)}` : trip.pod_status === "Verified" ? "POD ready for billing" : "Verified POD required"}</small>{!invoice && trip.pod_status === "Verified" && <button disabled={busy} onClick={() => void onAct({ action: "createClientInvoice", tripId: trip.id }, "Client invoice issued")}>Create invoice</button>}</article><article><Status>{bill ? bill.audit_status : "Not submitted"}</Status><strong>Supplier bill</strong><small>{bill ? `${bill.bill_number} - ${money(bill.billed_amount)}` : "Record owner or broker bill"}</small>{!bill && <button disabled={busy} onClick={() => { const billNumber = window.prompt("Supplier bill number"); if (billNumber) void onAct({ action: "submitSupplierBill", tripId: trip.id, billNumber }, "Supplier bill submitted for audit"); }}>Submit bill</button>}</article></div></section></div></Modal>;
}

function IndentModal({ data, busy, onClose, onSubmit }: { data: TmsState; busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <Modal onClose={onClose}><header className="tms-drawer-head"><div><span>NEW CLIENT DEMAND</span><h2>Capture transport indent</h2><p>Record the client's exact commitment and the time allowed to place capacity.</p></div><button onClick={onClose}>x</button></header><form className="tms-modal-form" onSubmit={submit}><label className="wide">Client<select name="clientId" required defaultValue=""><option value="">Select client</option>{data.clients.filter((row) => row.status === "Active").map((row) => <option key={String(row.id)} value={String(row.id)}>{row.name}</option>)}</select></label><label>Client reference<input name="clientReference" placeholder="PO / email / indent no." /></label><label>Reporting date and time<input name="reportingAt" type="datetime-local" required /></label><label>Vehicle placement ETA (hours)<input name="placementEtaHours" type="number" min="1" max="168" defaultValue="4" required /><small className="tms-field-note">Countdown starts immediately after the indent is created.</small></label><label>Origin<input name="origin" required /></label><label>Destination<input name="destination" required /></label><label>Vehicle type<select name="vehicleType"><option>32 ft MXL</option><option>32 ft SXL</option><option>22 ft closed</option><option>Open 14 tyre</option><option>Container 20 ft</option><option>Trailer</option></select></label><label>Material<input name="material" required /></label><label>Weight (MT)<input name="weightTonnes" type="number" min="0" /></label><label>Vehicles required<input name="vehiclesRequired" type="number" min="1" defaultValue="1" /></label><label>Committed client rate<input name="sellRate" type="number" min="1" required /></label><label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Urgent</option></select></label><label>Owner<input name="owner" defaultValue="Placement Desk" /></label><label className="wide">Operating instructions<textarea name="instructions" /></label><footer><button type="button" onClick={onClose}>Cancel</button><button className="tms-primary" disabled={busy}>Create indent</button></footer></form></Modal>;
}

function ClientModal({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) { return <SimpleModal title="Add client account" eyebrow="CLIENT MASTER" busy={busy} onClose={onClose} onSubmit={onSubmit}><label>Name<input name="name" required /></label><label>Short code<input name="code" required maxLength={10} /></label><label>GSTIN<input name="gstin" /></label><label>Contact person<input name="contactName" /></label><label>Phone<input name="phone" /></label><label>Email<input name="email" type="email" /></label><label>Credit days<input name="creditDays" type="number" min="0" defaultValue="30" /></label></SimpleModal>; }

function SupplierModal({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) { return <SimpleModal title="Add capacity supplier" eyebrow="OWNER / BROKER MASTER" busy={busy} onClose={onClose} onSubmit={onSubmit}><label>Name<input name="name" required /></label><label>Supplier type<select name="supplierType"><option>Direct owner</option><option>Market broker</option><option>Fleet vendor</option></select></label><label>Contact person<input name="contactName" /></label><label>Phone<input name="phone" required /></label><label>Email<input name="email" type="email" /></label><label>PAN<input name="pan" /></label><label>GSTIN<input name="gstin" /></label><label>KYC status<select name="kycStatus"><option>Pending</option><option>Verified</option><option>Rejected</option></select></label><label>Bank status<select name="bankStatus"><option>Pending</option><option>Verified</option></select></label></SimpleModal>; }

function VehicleModal({ data, busy, onClose, onSubmit }: { data: TmsState; busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) { return <SimpleModal title="Register market vehicle" eyebrow="VEHICLE AND OWNER" busy={busy} onClose={onClose} onSubmit={onSubmit}><label className="wide">Capacity supplier<select name="supplierId" required><option value="">Select owner, broker or vendor</option>{data.suppliers.map((row) => <option value={String(row.id)} key={String(row.id)}>{row.name} - {row.supplier_type}</option>)}</select></label><label>Registration number<input name="registrationNumber" required /></label><label>Vehicle type<select name="vehicleType"><option>32 ft MXL</option><option>32 ft SXL</option><option>22 ft closed</option><option>Open 14 tyre</option><option>Container 20 ft</option><option>Trailer</option></select></label><label>Owner name<input name="ownerName" required /></label><label>Owner phone<input name="ownerPhone" required /></label><label>Capacity (MT)<input name="capacityTonnes" type="number" min="0" /></label><label>Current city<input name="currentCity" /></label><label>Driver name<input name="driverName" /></label><label>Driver phone<input name="driverPhone" /></label><label>Document status<select name="documentStatus"><option>Pending</option><option>Verified</option><option>Expiring soon</option></select></label></SimpleModal>; }

function SimpleModal({ title, eyebrow, busy, onClose, onSubmit, children }: { title: string; eyebrow: string; busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void; children: ReactNode }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <Modal onClose={onClose}><header className="tms-drawer-head"><div><span>{eyebrow}</span><h2>{title}</h2><p>Keep the operational master complete before placement.</p></div><button onClick={onClose}>x</button></header><form className="tms-modal-form" onSubmit={submit}>{children}<footer><button type="button" onClick={onClose}>Cancel</button><button className="tms-primary" disabled={busy}>Save record</button></footer></form></Modal>;
}
