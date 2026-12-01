"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Row = Record<string, string | number | boolean | null>;
type State = {
  indents: Row[]; partners: Row[]; vehicles: Row[]; quotes: Row[]; trips: Row[]; documents: Row[];
  ledger: Row[]; customers: Row[]; customerLocations: Row[]; contracts: Row[]; tripEvents: Row[];
  tripExceptions: Row[]; tripCharges: Row[]; invoices: Row[]; settlements: Row[]; compliance: Row[];
  milestones: string[];
};
type View = "control" | "orders" | "procurement" | "trips" | "exceptions" | "customers" | "fleet" | "finance" | "compliance" | "analytics";

const emptyState: State = {
  indents: [], partners: [], vehicles: [], quotes: [], trips: [], documents: [], ledger: [], customers: [],
  customerLocations: [], contracts: [], tripEvents: [], tripExceptions: [], tripCharges: [], invoices: [],
  settlements: [], compliance: [], milestones: [],
};
const navigation: { id: View; label: string; group: string; glyph: string }[] = [
  { id: "control", label: "Control tower", group: "COMMAND", glyph: "CT" },
  { id: "orders", label: "Orders & indents", group: "PLAN", glyph: "OR" },
  { id: "procurement", label: "Procurement", group: "PLAN", glyph: "PR" },
  { id: "trips", label: "Trip execution", group: "MOVE", glyph: "TR" },
  { id: "exceptions", label: "Exceptions", group: "MOVE", glyph: "EX" },
  { id: "customers", label: "Customers & rates", group: "NETWORK", glyph: "CU" },
  { id: "fleet", label: "Partners & fleet", group: "NETWORK", glyph: "FL" },
  { id: "finance", label: "Billing & settlement", group: "CONTROL", glyph: "₹" },
  { id: "compliance", label: "Compliance", group: "CONTROL", glyph: "CO" },
  { id: "analytics", label: "Analytics", group: "CONTROL", glyph: "AN" },
];

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);
const compactMoney = (value: number) => value >= 100000 ? `₹${(value / 100000).toFixed(1)}L` : money(value);
const displayDate = (value: unknown, includeTime = false) => {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-IN", includeTime ? { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "2-digit", month: "short", year: "numeric" }).format(date);
};
const tone = (status: unknown) => {
  const value = String(status).toLowerCase();
  if (["paid", "delivered", "verified", "ready", "active", "approved", "issued"].some((part) => value.includes(part))) return "success";
  if (["critical", "expired", "disputed", "rejected"].some((part) => value.includes(part))) return "danger";
  if (["high", "due", "pending", "open", "sourcing", "expiring", "hold"].some((part) => value.includes(part))) return "warning";
  return "info";
};

function Status({ children }: { children: React.ReactNode }) {
  return <span className={`tms-status ${tone(children)}`}><i />{children}</span>;
}

export default function TmsApp() {
  const [data, setData] = useState<State>(emptyState);
  const [view, setView] = useState<View>("control");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [orderModal, setOrderModal] = useState(false);
  const [customerModal, setCustomerModal] = useState(false);
  const [selectedIndent, setSelectedIndent] = useState<string | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/state", { cache: "no-store" });
    const result = await response.json() as State & { error?: string };
    if (!response.ok) throw new Error(result.error || "Could not load the TMS workspace");
    setData({ ...emptyState, ...result });
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialState() {
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        const result = await response.json() as State & { error?: string };
        if (!response.ok) throw new Error(result.error || "Could not load the TMS workspace");
        if (active) setData({ ...emptyState, ...result });
      } catch (error) {
        if (active) setToast(error instanceof Error ? error.message : "Could not load workspace");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitialState();
    return () => { active = false; };
  }, []);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 3600); return () => window.clearTimeout(timer); }, [toast]);

  async function act(payload: Record<string, unknown>, success: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Action failed");
      await refresh(); setToast(success);
    } catch (error) { setToast(error instanceof Error ? error.message : "Action failed"); }
    finally { setBusy(false); }
  }

  const filteredIndents = useMemo(() => data.indents.filter((row) => Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase())), [data.indents, query]);
  const activeTrips = data.trips.filter((trip) => trip.status !== "Delivered");
  const openExceptions = data.tripExceptions.filter((item) => item.status !== "Resolved");
  const receivables = data.invoices.filter((item) => item.status !== "Paid").reduce((sum, item) => sum + Number(item.amount), 0);
  const payables = data.settlements.filter((item) => item.status !== "Paid").reduce((sum, item) => sum + Number(item.payable_amount), 0);
  const margin = data.indents.reduce((sum, item) => sum + Math.max(0, Number(item.sell_rate) - Number(item.buy_rate)), 0);
  const selectedIndentRow = data.indents.find((item) => item.id === selectedIndent) || null;
  const selectedTripRow = data.trips.find((item) => item.id === selectedTrip) || null;
  const title = navigation.find((item) => item.id === view)?.label || "Control tower";

  if (loading) return <div className="tms-loader"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={180} height={60} priority /><span /><p>Preparing freight command centre…</p></div>;

  return <main className="tms-shell">
    <aside className="tms-sidebar">
      <a href="/ops" className="tms-brand"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={150} height={48} priority /><span>TMS</span></a>
      <div className="tms-tenant"><span>SL</span><p><strong>SHUN LINK</strong><small>National operations</small></p><b>⌄</b></div>
      <nav>{["COMMAND", "PLAN", "MOVE", "NETWORK", "CONTROL"].map((group) => <section key={group}><p>{group}</p>{navigation.filter((item) => item.group === group).map((item) => {
        const count = item.id === "exceptions" ? openExceptions.length : item.id === "trips" ? activeTrips.length : item.id === "orders" ? data.indents.length : 0;
        return <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}><i>{item.glyph}</i><span>{item.label}</span>{count > 0 && <em>{count}</em>}</button>;
      })}</section>)}</nav>
      <div className="tms-sidebar-foot"><span className="tms-live-dot" /><p><strong>Operations online</strong><small>Data synced moments ago</small></p></div>
    </aside>

    <section className="tms-main">
      <header className="tms-topbar"><div><p>FREIGHT OPERATING SYSTEM</p><h1>{title}</h1></div><label className="tms-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, trip, customer or vehicle" /></label><div className="tms-top-actions"><a href="/ops">Broker desk</a><button className="tms-icon" aria-label="Notifications">●</button><button className="tms-primary" onClick={() => setOrderModal(true)}>＋ New order</button></div></header>

      {view === "control" && <ControlTower data={data} activeTrips={activeTrips} exceptions={openExceptions} receivables={receivables} margin={margin} setView={setView} onTrip={setSelectedTrip} />}
      {view === "orders" && <Orders rows={filteredIndents} quotes={data.quotes} onOpen={setSelectedIndent} onNew={() => setOrderModal(true)} />}
      {view === "procurement" && <Procurement data={data} onOpen={setSelectedIndent} />}
      {view === "trips" && <Trips data={data} busy={busy} onOpen={setSelectedTrip} onAdvance={(tripId) => act({ action: "advanceTrip", tripId }, "Trip milestone updated")} />}
      {view === "exceptions" && <Exceptions data={data} busy={busy} onOpenTrip={setSelectedTrip} onResolve={(id, resolution) => act({ action: "resolveTripException", id, resolution }, "Exception resolved")} />}
      {view === "customers" && <Customers data={data} onNew={() => setCustomerModal(true)} />}
      {view === "fleet" && <Fleet data={data} />}
      {view === "finance" && <Finance data={data} receivables={receivables} payables={payables} margin={margin} busy={busy} onInvoice={(id, status) => act({ action: "updateInvoiceStatus", id, status }, "Invoice status updated")} onSettlement={(id, status) => act({ action: "updateSettlementStatus", id, status }, "Settlement status updated")} />}
      {view === "compliance" && <Compliance data={data} busy={busy} onCreate={(payload) => act({ action: "createComplianceRecord", ...payload }, "Compliance record added")} />}
      {view === "analytics" && <Analytics data={data} margin={margin} />}
    </section>

    {orderModal && <OrderModal customers={data.customers} busy={busy} onClose={() => setOrderModal(false)} onSubmit={async (payload) => { await act({ action: "createIndent", ...payload }, "Order created and sent to procurement"); setOrderModal(false); setView("procurement"); }} />}
    {customerModal && <CustomerModal busy={busy} onClose={() => setCustomerModal(false)} onSubmit={async (payload) => { await act({ action: "createCustomer", ...payload }, "Customer added"); setCustomerModal(false); }} />}
    {selectedIndentRow && <IndentDrawer indent={selectedIndentRow} data={data} busy={busy} onClose={() => setSelectedIndent(null)} onAction={act} />}
    {selectedTripRow && <TripDrawer trip={selectedTripRow} data={data} busy={busy} onClose={() => setSelectedTrip(null)} onAction={act} />}
    {toast && <div className="tms-toast"><b>✓</b>{toast}</div>}
  </main>;
}

function ControlTower({ data, activeTrips, exceptions, receivables, margin, setView, onTrip }: { data: State; activeTrips: Row[]; exceptions: Row[]; receivables: number; margin: number; setView: (view: View) => void; onTrip: (id: string) => void }) {
  const placementPending = data.indents.filter((item) => ["Sourcing", "Quotes open", "Vehicle proposed"].includes(String(item.status)));
  return <div className="tms-view">
    <section className="tms-hero"><div><span className="tms-kicker">TODAY’S NETWORK PULSE</span><h2>Move every load with fewer calls and faster decisions.</h2><p>{placementPending.length} placements pending · {activeTrips.length} trips active · {exceptions.length} exceptions need ownership</p></div><div className="tms-hero-actions"><button onClick={() => setView("exceptions")}>Review exceptions</button><button onClick={() => setView("procurement")}>Open procurement →</button></div></section>
    <section className="tms-kpis"><article><span>Placement queue</span><strong>{placementPending.length}</strong><small>{data.quotes.filter((q) => q.status === "Open").length} live bids</small></article><article><span>Active trips</span><strong>{activeTrips.length}</strong><small>{activeTrips.filter((trip) => String(trip.tracking_status).includes("Live")).length} moving normally</small></article><article className={exceptions.length ? "attention" : ""}><span>Open exceptions</span><strong>{exceptions.length}</strong><small>{exceptions.filter((item) => ["High", "Critical"].includes(String(item.severity))).length} high priority</small></article><article><span>Receivables</span><strong>{compactMoney(receivables)}</strong><small>{data.invoices.filter((item) => item.status !== "Paid").length} invoices open</small></article><article className="dark"><span>Protected margin</span><strong>{compactMoney(margin)}</strong><small>Across placed orders</small></article></section>
    <section className="tms-dashboard-grid"><article className="tms-panel"><header><div><span>LIVE MOVEMENT</span><h3>Trips requiring attention</h3></div><button onClick={() => setView("trips")}>All trips →</button></header><div className="tms-trip-list">{activeTrips.slice(0, 5).map((trip) => { const issue = exceptions.find((item) => item.trip_id === trip.id); return <button key={String(trip.id)} onClick={() => onTrip(String(trip.id))}><span className="tms-route-mark">{String(trip.origin).slice(0, 2).toUpperCase()}</span><p><strong>{trip.origin} → {trip.destination}</strong><small>{trip.id} · {trip.vehicle_id} · {trip.partner_name}</small></p><div><Status>{String(trip.status)}</Status><small>{displayDate(trip.eta, true)}</small></div>{issue ? <b className="tms-exception-flag">{issue.severity}</b> : <b className="tms-ok-flag">On plan</b>}</button>; })}</div></article>
      <article className="tms-panel tms-exception-panel"><header><div><span>EXCEPTION DESK</span><h3>Act before SLA impact</h3></div></header>{exceptions.slice(0, 4).map((item) => <button key={String(item.id)} onClick={() => onTrip(String(item.trip_id))}><i className={String(item.severity).toLowerCase()}>{String(item.severity).slice(0, 1)}</i><p><strong>{item.summary}</strong><small>{item.trip_id} · {item.owner}</small></p><span>{displayDate(item.due_at, true)}</span></button>)}{!exceptions.length && <Empty title="No open exceptions" note="Your active network is operating within plan." />}</article></section>
    <section className="tms-flow"><div><span>01</span><p><strong>Demand</strong><small>{data.indents.length} orders</small></p></div><b>→</b><div><span>02</span><p><strong>Procure</strong><small>{placementPending.length} open</small></p></div><b>→</b><div><span>03</span><p><strong>Execute</strong><small>{activeTrips.length} active</small></p></div><b>→</b><div><span>04</span><p><strong>Deliver</strong><small>{data.trips.filter((t) => t.status === "Delivered").length} closed</small></p></div><b>→</b><div><span>05</span><p><strong>Settle</strong><small>{data.settlements.filter((s) => s.status !== "Paid").length} pending</small></p></div></section>
  </div>;
}

function Orders({ rows, quotes, onOpen, onNew }: { rows: Row[]; quotes: Row[]; onOpen: (id: string) => void; onNew: () => void }) {
  return <div className="tms-view"><PageIntro eyebrow="ORDER MANAGEMENT" title="Customer orders and transport indents" note="One source of truth from demand capture through placement." action={<button className="tms-primary" onClick={onNew}>＋ Create order</button>} /><div className="tms-stage-row">{["Sourcing", "Quotes open", "Placed", "Active", "Delivered"].map((stage) => <article key={stage}><span>{rows.filter((item) => item.status === stage).length}</span><small>{stage}</small></article>)}</div><article className="tms-panel"><DataTable headers={["Order", "Customer", "Lane", "Equipment", "Reporting", "Bids", "Status", ""]}>{rows.map((item) => <tr key={String(item.id)}><td><strong>{item.id}</strong><small>{item.owner} · {item.priority}</small></td><td><strong>{item.customer}</strong><small>{item.material}</small></td><td><strong>{item.origin} → {item.destination}</strong><small>{item.weight_tonnes} MT</small></td><td>{item.vehicle_type}</td><td>{displayDate(item.reporting_at, true)}</td><td>{quotes.filter((q) => q.indent_id === item.id).length}</td><td><Status>{String(item.status)}</Status></td><td><button className="tms-row-action" onClick={() => onOpen(String(item.id))}>Open →</button></td></tr>)}</DataTable></article></div>;
}

function Procurement({ data, onOpen }: { data: State; onOpen: (id: string) => void }) {
  const open = data.indents.filter((item) => ["Sourcing", "Quotes open", "Vehicle proposed"].includes(String(item.status)));
  return <div className="tms-view"><PageIntro eyebrow="FREIGHT PROCUREMENT" title="Contract and spot placement desk" note="Compare capacity, cost and service confidence before awarding every load." /><section className="tms-procurement-grid">{open.map((indent) => { const bids = data.quotes.filter((quote) => quote.indent_id === indent.id); const best = bids.length ? Math.min(...bids.map((q) => Number(q.amount))) : 0; return <article key={String(indent.id)}><header><Status>{String(indent.priority)}</Status><span>{indent.id}</span></header><h3>{indent.origin} <b>→</b> {indent.destination}</h3><p>{indent.customer} · {indent.vehicle_type} · {indent.weight_tonnes} MT</p><div className="tms-bid-metrics"><span><small>Customer rate</small><strong>{money(Number(indent.sell_rate))}</strong></span><span><small>Best bid</small><strong>{best ? money(best) : "Awaiting"}</strong></span><span><small>Potential margin</small><strong>{best ? money(Number(indent.sell_rate) - best) : "—"}</strong></span></div><div className="tms-bid-foot"><p><strong>{bids.length} bids</strong><small>Reporting {displayDate(indent.reporting_at, true)}</small></p><button onClick={() => onOpen(String(indent.id))}>Compare & award →</button></div></article>; })}</section>{!open.length && <Empty title="Procurement queue is clear" note="New orders will appear here when sourcing begins." />}</div>;
}

function Trips({ data, busy, onOpen, onAdvance }: { data: State; busy: boolean; onOpen: (id: string) => void; onAdvance: (id: string) => void }) {
  return <div className="tms-view"><PageIntro eyebrow="TRIP EXECUTION" title="Dispatch-to-delivery control" note="Milestones, driver, documents and commercial closure on one timeline." /><section className="tms-trip-cards">{data.trips.map((trip) => { const index = Number(trip.milestone_index); const exceptionCount = data.tripExceptions.filter((item) => item.trip_id === trip.id && item.status !== "Resolved").length; return <article key={String(trip.id)}><header><p><span>{trip.id}</span><strong>{trip.origin} → {trip.destination}</strong><small>{trip.customer}</small></p><Status>{String(trip.status)}</Status></header><div className="tms-trip-facts"><span><small>Vehicle</small><strong>{trip.vehicle_id}</strong></span><span><small>Driver</small><strong>{trip.driver_name}</strong></span><span><small>ETA</small><strong>{displayDate(trip.eta, true)}</strong></span><span><small>Tracking</small><strong>{trip.tracking_status}</strong></span></div><div className="tms-progress"><span style={{ width: `${Math.max(4, index / Math.max(1, data.milestones.length - 1) * 100)}%` }} /></div><div className="tms-milestones">{data.milestones.map((milestone, milestoneIndex) => <span className={milestoneIndex <= index ? "done" : ""} key={milestone}>{milestone}</span>)}</div><footer><div>{exceptionCount > 0 ? <b className="tms-exception-flag">{exceptionCount} exception{exceptionCount > 1 ? "s" : ""}</b> : <b className="tms-ok-flag">No open exception</b>}</div><button onClick={() => onOpen(String(trip.id))}>Timeline</button><button className="primary" disabled={busy || index >= data.milestones.length - 1} onClick={() => onAdvance(String(trip.id))}>{index >= data.milestones.length - 1 ? "Trip closed" : `Mark ${data.milestones[index + 1]}`}</button></footer></article>; })}</section></div>;
}

function Exceptions({ data, busy, onOpenTrip, onResolve }: { data: State; busy: boolean; onOpenTrip: (id: string) => void; onResolve: (id: string, resolution: string) => void }) {
  const [resolution, setResolution] = useState<Record<string, string>>({});
  return <div className="tms-view"><PageIntro eyebrow="EXCEPTION MANAGEMENT" title="One queue for operational risk" note="Prioritise delays, detention, tracking loss and document gaps by business impact." /><article className="tms-panel"><DataTable headers={["Priority", "Exception", "Trip & lane", "Owner", "Due", "Status", "Resolution"]}>{data.tripExceptions.map((item) => <tr key={String(item.id)}><td><span className={`tms-severity ${String(item.severity).toLowerCase()}`}>{item.severity}</span></td><td><strong>{item.category}</strong><small>{item.summary}</small></td><td><button className="tms-link-button" onClick={() => onOpenTrip(String(item.trip_id))}>{item.trip_id}</button><small>{item.origin} → {item.destination}</small></td><td>{item.owner}</td><td>{displayDate(item.due_at, true)}</td><td><Status>{String(item.status)}</Status></td><td>{item.status === "Resolved" ? <small>{item.resolution}</small> : <div className="tms-inline-action"><input value={resolution[String(item.id)] || ""} onChange={(event) => setResolution({ ...resolution, [String(item.id)]: event.target.value })} placeholder="Resolution note" /><button disabled={busy || !resolution[String(item.id)]} onClick={() => onResolve(String(item.id), resolution[String(item.id)])}>Resolve</button></div>}</td></tr>)}</DataTable></article></div>;
}

function Customers({ data, onNew }: { data: State; onNew: () => void }) {
  return <div className="tms-view"><PageIntro eyebrow="COMMERCIAL MASTER" title="Customers, locations and contracted rates" note="Control service commitments and commercial terms before execution begins." action={<button className="tms-primary" onClick={onNew}>＋ Add customer</button>} /><section className="tms-customer-grid">{data.customers.map((customer) => { const locations = data.customerLocations.filter((item) => item.customer_id === customer.id); const contracts = data.contracts.filter((item) => item.customer_id === customer.id); return <article key={String(customer.id)}><header><span>{customer.short_code || String(customer.name).slice(0, 2).toUpperCase()}</span><div><h3>{customer.name}</h3><p>{customer.gstin || "GSTIN pending"}</p></div><Status>{String(customer.status)}</Status></header><div className="tms-customer-contact"><span><small>Contact</small><strong>{customer.contact_name || "—"}</strong></span><span><small>Credit</small><strong>{customer.credit_days} days</strong></span><span><small>Limit</small><strong>{compactMoney(Number(customer.credit_limit))}</strong></span></div><footer><span>{locations.length} locations</span><span>{contracts.length} active rates</span><span>{customer.email}</span></footer></article>; })}</section></div>;
}

function Fleet({ data }: { data: State }) {
  return <div className="tms-view"><PageIntro eyebrow="CAPACITY NETWORK" title="Transport partners and available vehicles" note="KYC confidence, lane strength and live capacity in one place." /><section className="tms-network-grid"><article className="tms-panel"><header><div><span>TRANSPORTERS</span><h3>Approved partner network</h3></div></header>{data.partners.map((partner) => <div className="tms-partner-row" key={String(partner.id)}><i>{String(partner.name).split(" ").map((part) => part[0]).join("").slice(0, 2)}</i><p><strong>{partner.name}</strong><small>{partner.city} · {partner.preferred_lanes}</small></p><span><strong>{Number(partner.rating) / 10}</strong><small>rating</small></span><span><strong>{partner.on_time_rate}%</strong><small>on time</small></span><Status>{String(partner.status)}</Status></div>)}</article><article className="tms-panel"><header><div><span>VEHICLES</span><h3>Availability board</h3></div></header><div className="tms-vehicle-grid">{data.vehicles.map((vehicle) => <div key={String(vehicle.id)}><header><strong>{vehicle.id}</strong><Status>{String(vehicle.availability)}</Status></header><h4>{vehicle.type}</h4><p>{vehicle.capacity} · {vehicle.current_city}</p><footer><span>{vehicle.driver_name}</span><small>{vehicle.document_status}</small></footer></div>)}</div></article></section></div>;
}

function Finance({ data, receivables, payables, margin, busy, onInvoice, onSettlement }: { data: State; receivables: number; payables: number; margin: number; busy: boolean; onInvoice: (id: string, status: string) => void; onSettlement: (id: string, status: string) => void }) {
  return <div className="tms-view"><PageIntro eyebrow="FREIGHT ACCOUNTING" title="Billing, settlement and trip profitability" note="Match every commercial charge to the trip before money moves." /><section className="tms-finance-summary"><article><span>Open receivables</span><strong>{compactMoney(receivables)}</strong><small>{data.invoices.filter((item) => item.status !== "Paid").length} invoices</small></article><article><span>Open payables</span><strong>{compactMoney(payables)}</strong><small>{data.settlements.filter((item) => item.status !== "Paid").length} settlements</small></article><article className="margin"><span>Gross margin</span><strong>{compactMoney(margin)}</strong><small>{receivables ? Math.round(margin / receivables * 100) : 0}% of open billing</small></article><article><span>Charges awaiting approval</span><strong>{data.tripCharges.filter((item) => item.status === "Pending approval").length}</strong><small>{compactMoney(data.tripCharges.filter((item) => item.status === "Pending approval").reduce((sum, item) => sum + Number(item.amount), 0))}</small></article></section><div className="tms-finance-grid"><article className="tms-panel"><header><div><span>CUSTOMER BILLING</span><h3>Invoices</h3></div></header><DataTable headers={["Invoice", "Customer", "Trip", "Amount", "Due", "Status", ""]}>{data.invoices.map((invoice) => <tr key={String(invoice.id)}><td><strong>{invoice.invoice_number}</strong><small>{displayDate(invoice.invoice_date)}</small></td><td>{invoice.customer}</td><td>{invoice.trip_id}</td><td><strong>{money(Number(invoice.amount))}</strong></td><td>{displayDate(invoice.due_date)}</td><td><Status>{String(invoice.status)}</Status></td><td>{invoice.status !== "Paid" && <button disabled={busy} className="tms-row-action" onClick={() => onInvoice(String(invoice.id), invoice.status === "Draft" || invoice.status === "Ready to issue" ? "Issued" : "Paid")}>{invoice.status === "Draft" || invoice.status === "Ready to issue" ? "Issue" : "Mark paid"}</button>}</td></tr>)}</DataTable></article><article className="tms-panel"><header><div><span>TRANSPORTER PAYMENTS</span><h3>Settlements</h3></div></header><DataTable headers={["Settlement", "Partner", "Trip", "Gross", "Payable", "Status", ""]}>{data.settlements.map((item) => <tr key={String(item.id)}><td><strong>{item.id}</strong><small>{item.reference}</small></td><td>{item.partner_name}</td><td>{item.trip_id}</td><td>{money(Number(item.gross_amount))}</td><td><strong>{money(Number(item.payable_amount))}</strong></td><td><Status>{String(item.status)}</Status></td><td>{item.status !== "Paid" && <button disabled={busy || item.status === "Pending POD"} className="tms-row-action" onClick={() => onSettlement(String(item.id), "Paid")}>Pay & close</button>}</td></tr>)}</DataTable></article></div></div>;
}

function Compliance({ data, busy, onCreate }: { data: State; busy: boolean; onCreate: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; onCreate(Object.fromEntries(new FormData(form).entries())); form.reset(); }
  return <div className="tms-view"><PageIntro eyebrow="INDIA COMPLIANCE" title="Vehicle, vendor and trip document control" note="Track verification and validity before a vehicle is released." /><section className="tms-compliance-layout"><article className="tms-panel"><DataTable headers={["Entity", "Record", "Document", "Number", "Valid until", "Status"]}>{data.compliance.map((item) => <tr key={String(item.id)}><td>{item.entity_type}</td><td><strong>{item.entity_id}</strong></td><td>{item.document_type}</td><td>{item.document_number || "—"}</td><td>{displayDate(item.valid_until)}</td><td><Status>{String(item.status)}</Status></td></tr>)}</DataTable></article><form className="tms-side-form" onSubmit={submit}><span>NEW RECORD</span><h3>Add compliance document</h3><label>Entity type<select name="entityType"><option>Vehicle</option><option>Partner</option><option>Driver</option><option>Trip</option></select></label><label>Entity ID<input name="entityId" required placeholder="MH12AB4581" /></label><label>Document<select name="documentType"><option>RC</option><option>Insurance</option><option>Permit</option><option>Fitness</option><option>PUC</option><option>Driving licence</option><option>GSTIN</option><option>E-Way Bill</option></select></label><label>Document number<input name="documentNumber" /></label><label>Valid until<input name="validUntil" type="date" /></label><label>Status<select name="status"><option>Pending</option><option>Verified</option><option>Expiring soon</option><option>Expired</option></select></label><button className="tms-primary" disabled={busy}>Save record</button></form></section></div>;
}

function Analytics({ data, margin }: { data: State; margin: number }) {
  const placed = data.indents.filter((item) => ["Placed", "Active", "Delivered"].includes(String(item.status))).length;
  const delivered = data.trips.filter((item) => item.status === "Delivered").length;
  const totalTrips = data.trips.length || 1;
  const lanes = Array.from(new Set(data.indents.map((item) => `${item.origin} → ${item.destination}`))).slice(0, 5);
  return <div className="tms-view"><PageIntro eyebrow="PERFORMANCE INTELLIGENCE" title="Commercial and service analytics" note="A practical management view built from live operating records." /><section className="tms-analytics-grid"><article className="tms-score-card"><span>Placement conversion</span><strong>{data.indents.length ? Math.round(placed / data.indents.length * 100) : 0}%</strong><div><i style={{ width: `${data.indents.length ? placed / data.indents.length * 100 : 0}%` }} /></div><small>{placed} of {data.indents.length} orders placed</small></article><article className="tms-score-card"><span>Delivery completion</span><strong>{Math.round(delivered / totalTrips * 100)}%</strong><div><i style={{ width: `${delivered / totalTrips * 100}%` }} /></div><small>{delivered} trips delivered</small></article><article className="tms-score-card"><span>Average trip margin</span><strong>{compactMoney(placed ? margin / placed : 0)}</strong><div><i style={{ width: "68%" }} /></div><small>{compactMoney(margin)} protected total</small></article></section><section className="tms-analytics-split"><article className="tms-panel"><header><div><span>LANE PERFORMANCE</span><h3>Demand and rate intelligence</h3></div></header>{lanes.map((lane, index) => { const orders = data.indents.filter((item) => `${item.origin} → ${item.destination}` === lane); const avg = orders.reduce((sum, item) => sum + Number(item.sell_rate), 0) / Math.max(1, orders.length); return <div className="tms-lane-analytics" key={lane}><span>0{index + 1}</span><p><strong>{lane}</strong><small>{orders.length} orders</small></p><div><i style={{ width: `${Math.min(100, 35 + orders.length * 18)}%` }} /></div><b>{money(avg)}</b></div>})}</article><article className="tms-panel"><header><div><span>PARTNER SCORECARD</span><h3>Service confidence</h3></div></header>{data.partners.slice(0, 5).map((partner) => <div className="tms-score-row" key={String(partner.id)}><i>{String(partner.name).slice(0, 2).toUpperCase()}</i><p><strong>{partner.name}</strong><small>{partner.fleet_size} vehicles</small></p><span>{partner.on_time_rate}%<small>OTIF</small></span><b>{Number(partner.rating) / 10}</b></div>)}</article></section></div>;
}

function IndentDrawer({ indent, data, busy, onClose, onAction }: { indent: Row; data: State; busy: boolean; onClose: () => void; onAction: (payload: Record<string, unknown>, success: string) => Promise<void> }) {
  const [vehicleChoice, setVehicleChoice] = useState<Record<string, string>>({});
  const bids = data.quotes.filter((quote) => quote.indent_id === indent.id);
  function addBid(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; void onAction({ action: "addQuote", indentId: indent.id, ...Object.fromEntries(new FormData(form).entries()) }, "Transporter bid recorded"); form.reset(); }
  return <ModalShell onClose={onClose}><header className="tms-drawer-head"><div><span>{indent.id} · {indent.customer}</span><h2>{indent.origin} → {indent.destination}</h2><p>{indent.vehicle_type} · {indent.material} · Reporting {displayDate(indent.reporting_at, true)}</p></div><button onClick={onClose}>×</button></header><div className="tms-drawer-body"><section className="tms-commercial-strip"><span><small>Customer rate</small><strong>{money(Number(indent.sell_rate))}</strong></span><span><small>Selected buy</small><strong>{Number(indent.buy_rate) ? money(Number(indent.buy_rate)) : "Pending"}</strong></span><span><small>Margin</small><strong>{Number(indent.buy_rate) ? money(Number(indent.sell_rate) - Number(indent.buy_rate)) : "—"}</strong></span><Status>{String(indent.status)}</Status></section><h3 className="tms-subtitle">Live transporter bids</h3>{bids.map((bid) => { const vehicles = data.vehicles.filter((vehicle) => vehicle.partner_id === bid.partner_id && vehicle.availability === "Available"); return <article className="tms-bid-row" key={String(bid.id)}><i>{String(bid.partner_name).split(" ").map((x) => x[0]).join("").slice(0, 2)}</i><p><strong>{bid.partner_name}</strong><small>{Number(bid.rating) / 10} rating · {bid.on_time_rate}% on time</small></p><div><strong>{money(Number(bid.amount))}</strong><small>{displayDate(bid.reporting_at, true)}</small></div>{bid.status === "Open" ? <><select value={vehicleChoice[String(bid.id)] || ""} onChange={(event) => setVehicleChoice({ ...vehicleChoice, [String(bid.id)]: event.target.value })}><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option value={String(vehicle.id)} key={String(vehicle.id)}>{vehicle.id} · {vehicle.type}</option>)}</select><button disabled={busy || !vehicleChoice[String(bid.id)]} onClick={() => void onAction({ action: "acceptQuote", quoteId: bid.id, vehicleId: vehicleChoice[String(bid.id)] }, "Vehicle awarded and trip created")}>Award</button></> : <Status>{String(bid.status)}</Status>}</article>; })}<form className="tms-add-bid" onSubmit={addBid}><select name="partnerId" required defaultValue=""><option value="" disabled>Select transporter</option>{data.partners.map((partner) => <option value={String(partner.id)} key={String(partner.id)}>{partner.name}</option>)}</select><input name="amount" type="number" required placeholder="Bid amount" /><input name="reportingAt" type="datetime-local" required /><button disabled={busy}>＋ Add bid</button></form></div></ModalShell>;
}

function TripDrawer({ trip, data, busy, onClose, onAction }: { trip: Row; data: State; busy: boolean; onClose: () => void; onAction: (payload: Record<string, unknown>, success: string) => Promise<void> }) {
  const events = data.tripEvents.filter((item) => item.trip_id === trip.id);
  const exceptions = data.tripExceptions.filter((item) => item.trip_id === trip.id);
  const charges = data.tripCharges.filter((item) => item.trip_id === trip.id);
  function addException(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; void onAction({ action: "createTripException", tripId: trip.id, ...Object.fromEntries(new FormData(form).entries()) }, "Exception opened and assigned"); form.reset(); }
  function addCharge(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = event.currentTarget; void onAction({ action: "addTripCharge", tripId: trip.id, ...Object.fromEntries(new FormData(form).entries()) }, "Trip charge sent for approval"); form.reset(); }
  return <ModalShell onClose={onClose} wide><header className="tms-drawer-head"><div><span>{trip.id} · {trip.customer}</span><h2>{trip.origin} → {trip.destination}</h2><p>{trip.vehicle_id} · {trip.driver_name} · ETA {displayDate(trip.eta, true)}</p></div><Status>{String(trip.status)}</Status><button onClick={onClose}>×</button></header><div className="tms-drawer-body tms-trip-drawer"><section><h3 className="tms-subtitle">Trip timeline</h3><div className="tms-timeline">{events.map((item) => <article key={String(item.id)}><i /><div><span>{item.event_type}</span><strong>{item.status}</strong><p>{item.note}</p><small>{item.location || "Location not recorded"} · {displayDate(item.occurred_at, true)} · {item.created_by}</small></div></article>)}{!events.length && <Empty title="Timeline starts at dispatch" note="Milestones and tracking events will appear here." />}</div></section><aside><form className="tms-side-form compact" onSubmit={addException}><span>RAISE EXCEPTION</span><label>Category<select name="category"><option>Delay</option><option>Detention</option><option>Tracking loss</option><option>Breakdown</option><option>Document gap</option><option>Damage</option></select></label><label>Severity<select name="severity"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label><label>Owner<input name="owner" defaultValue="Control Tower" /></label><label>Summary<textarea name="summary" required placeholder="Describe the operational impact" /></label><button className="tms-primary" disabled={busy}>Open exception</button></form><form className="tms-side-form compact" onSubmit={addCharge}><span>ADD TRIP CHARGE</span><label>Charge<select name="chargeType"><option>Detention</option><option>Fuel advance</option><option>Driver allowance</option><option>Toll</option><option>Damage deduction</option><option>Other</option></select></label><label>Charge to<select name="chargeSide"><option>Customer</option><option>Vendor</option><option>Internal</option></select></label><label>Amount<input name="amount" type="number" min="1" required /></label><label>Note<input name="note" /></label><button className="tms-primary" disabled={busy}>Send for approval</button></form></aside><section className="tms-drawer-wide"><h3 className="tms-subtitle">Exceptions and charges</h3><div className="tms-mini-records">{exceptions.map((item) => <article key={String(item.id)}><Status>{String(item.status)}</Status><strong>{item.category}</strong><small>{item.summary}</small></article>)}{charges.map((item) => <article key={String(item.id)}><Status>{String(item.status)}</Status><strong>{item.charge_type} · {money(Number(item.amount))}</strong><small>{item.charge_side} · {item.note}</small>{item.status === "Pending approval" && <button disabled={busy} onClick={() => void onAction({ action: "approveTripCharge", id: item.id }, "Charge approved and financials updated")}>Approve</button>}</article>)}</div></section></div></ModalShell>;
}

function OrderModal({ customers, busy, onClose, onSubmit }: { customers: Row[]; busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <ModalShell onClose={onClose}><header className="tms-drawer-head"><div><span>NEW TRANSPORT DEMAND</span><h2>Create customer order</h2><p>The order enters the connected procurement queue immediately.</p></div><button onClick={onClose}>×</button></header><form className="tms-modal-form" onSubmit={submit}><label className="wide">Customer<select name="customer" required defaultValue=""><option value="" disabled>Select active customer</option>{customers.map((customer) => <option key={String(customer.id)}>{customer.name}</option>)}</select></label><label>Origin<input name="origin" required /></label><label>Destination<input name="destination" required /></label><label>Vehicle type<select name="vehicleType"><option>32 ft MXL</option><option>32 ft SXL</option><option>22 ft closed</option><option>Open 14 tyre</option><option>Container 20 ft</option></select></label><label>Material<input name="material" defaultValue="General cargo" /></label><label>Weight (MT)<input name="weightTonnes" type="number" min="0" defaultValue="18" /></label><label>Vehicles<input name="vehiclesRequired" type="number" min="1" defaultValue="1" /></label><label>Customer rate<input name="sellRate" type="number" min="0" required /></label><label>Reporting<input name="reportingAt" type="datetime-local" required /></label><label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Urgent</option></select></label><label>Owner<select name="owner"><option>AK</option><option>RM</option><option>SJ</option></select></label><label className="wide">Instructions<textarea name="notes" /></label><footer><button type="button" onClick={onClose}>Cancel</button><button className="tms-primary" disabled={busy}>{busy ? "Creating…" : "Create and source capacity"}</button></footer></form></ModalShell>;
}

function CustomerModal({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSubmit(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <ModalShell onClose={onClose}><header className="tms-drawer-head"><div><span>CUSTOMER ONBOARDING</span><h2>Add commercial account</h2><p>Create the master now; locations and rates can follow.</p></div><button onClick={onClose}>×</button></header><form className="tms-modal-form" onSubmit={submit}><label className="wide">Legal name<input name="name" required /></label><label>Short code<input name="shortCode" maxLength={8} /></label><label>GSTIN<input name="gstin" maxLength={15} /></label><label>Contact person<input name="contactName" /></label><label>Phone<input name="phone" /></label><label className="wide">Email<input name="email" type="email" /></label><label>Credit days<input name="creditDays" type="number" defaultValue="30" min="0" max="180" /></label><label>Credit limit<input name="creditLimit" type="number" defaultValue="0" min="0" /></label><footer><button type="button" onClick={onClose}>Cancel</button><button className="tms-primary" disabled={busy}>Add customer</button></footer></form></ModalShell>;
}

function PageIntro({ eyebrow, title, note, action }: { eyebrow: string; title: string; note: string; action?: React.ReactNode }) { return <section className="tms-page-intro"><div><span>{eyebrow}</span><h2>{title}</h2><p>{note}</p></div>{action}</section>; }
function DataTable({ headers, children }: { headers: string[]; children: React.ReactNode }) { return <div className="tms-table-wrap"><table className="tms-table"><thead><tr>{headers.map((header, index) => <th key={`${header}-${index}`}>{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>; }
function Empty({ title, note }: { title: string; note: string }) { return <div className="tms-empty"><span>◎</span><strong>{title}</strong><p>{note}</p></div>; }
function ModalShell({ children, onClose, wide = false }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) { return <div className="tms-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className={wide ? "tms-drawer wide" : "tms-drawer"} role="dialog" aria-modal="true">{children}</aside></div>; }
