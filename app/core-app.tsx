"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Row = Record<string, string | number | null>;
type State = { indents: Row[]; partners: Row[]; vehicles: Row[]; quotes: Row[]; trips: Row[]; documents: Row[]; ledger: Row[]; leads: Row[]; mailboxes: Row[]; mailThreads: Row[]; mailMessages: Row[]; milestones: string[] };
type View = "dashboard" | "mail" | "leads" | "indents" | "marketplace" | "placements" | "fleet" | "trips" | "finance";

const emptyState: State = { indents: [], partners: [], vehicles: [], quotes: [], trips: [], documents: [], ledger: [], leads: [], mailboxes: [], mailThreads: [], mailMessages: [], milestones: [] };
const navItems: { id: View; icon: string; label: string }[] = [
  { id: "dashboard", icon: "▦", label: "Command centre" }, { id: "mail", icon: "✉", label: "Mail desk" }, { id: "leads", icon: "✦", label: "Client enquiries" }, { id: "indents", icon: "◎", label: "Indents" },
  { id: "marketplace", icon: "↗", label: "Load board" }, { id: "placements", icon: "◇", label: "Placements" },
  { id: "fleet", icon: "▱", label: "Fleet network" }, { id: "trips", icon: "⌁", label: "Active trips" },
  { id: "finance", icon: "₹", label: "Finance" },
];

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const shortMoney = (value: number) => value >= 100000 ? `₹${(value / 100000).toFixed(2)}L` : money(value);
const dateTime = (value: string) => new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
const mailTime = (value: string) => new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(`${value}${value.includes("T") || value.endsWith("Z") ? "" : "Z"}`));
const statusTone = (status: string) => status.includes("Delivered") || status.includes("Placed") || status.includes("Paid") || status.includes("Verified") ? "green" : status.includes("Active") || status.includes("transit") || status.includes("proposed") || status.includes("Part") ? "blue" : status.includes("Urgent") || status.includes("Due") || status.includes("open") || status.includes("Sourcing") ? "amber" : "slate";

function Pill({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return <span className={`status-pill ${tone || statusTone(String(children))}`}><i />{children}</span>;
}

export default function CoreApp() {
  const [data, setData] = useState<State>(emptyState);
  const [view, setView] = useState<View>("dashboard");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [newIndentOpen, setNewIndentOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [vehicleChoices, setVehicleChoices] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/state", { cache: "no-store" });
    const payload = await response.json() as State & { error?: string };
    if (!response.ok) throw new Error(payload.error || "Could not load workspace");
    setData(payload);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialState() {
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        const payload = await response.json() as State & { error?: string };
        if (!response.ok) throw new Error(payload.error || "Could not load workspace");
        if (active) setData(payload);
      } catch (error) {
        if (active) setToast(error instanceof Error ? error.message : "Could not load workspace");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitialState();
    return () => { active = false; };
  }, []);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3200); return () => window.clearTimeout(timer); }, [toast]);

  async function runAction(payload: Record<string, unknown>, success?: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/state", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Action failed");
      await refresh(); if (success) setToast(success);
    } catch (error) { setToast(error instanceof Error ? error.message : "Action failed"); }
    finally { setBusy(false); }
  }

  const selected = data.indents.find((item) => item.id === selectedId) || null;
  const openIndents = data.indents.filter((item) => !["Delivered", "Active"].includes(String(item.status)));
  const placed = data.indents.filter((item) => ["Placed", "Active", "Delivered"].includes(String(item.status))).length;
  const grossMargin = data.indents.reduce((sum, item) => sum + Math.max(0, Number(item.sell_rate) - Number(item.buy_rate)), 0);
  const dueReceivables = data.ledger.filter((item) => item.entry_type === "Receivable" && item.status !== "Paid").reduce((sum, item) => sum + Number(item.amount), 0);
  const duePayables = data.ledger.filter((item) => item.entry_type === "Payable" && item.status !== "Paid").reduce((sum, item) => sum + Number(item.amount), 0);
  const filteredIndents = useMemo(() => data.indents.filter((item) => Object.values(item).join(" ").toLowerCase().includes(search.toLowerCase())), [data.indents, search]);

  const viewTitle = navItems.find((item) => item.id === view)?.label || "Command centre";
  const today = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toUpperCase();

  if (loading) return <div className="app-loader"><span className="brand-mark">SL</span><strong>Loading your transport desk…</strong></div>;

  return <main className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => setView("dashboard")}><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={170} height={50} priority /></button>
      <div className="workspace-chip"><span className="workspace-avatar">NR</span><span><strong>NorthRoute Logistics</strong><small>Mumbai HQ</small></span><span className="chevron">⌄</span></div>
      <nav aria-label="Main navigation"><p className="nav-label">WORKSPACE</p>{navItems.map((item) => <button className={view === item.id ? "nav-item active" : "nav-item"} onClick={() => setView(item.id)} key={item.id}><span className="nav-icon">{item.icon}</span><span>{item.label}</span>{item.id === "mail" && <em>{data.mailThreads.reduce((sum, thread) => sum + Number(thread.unread_count), 0)}</em>}{item.id === "leads" && <em>{data.leads.filter((lead) => lead.status === "New").length}</em>}{item.id === "indents" && <em>{openIndents.length}</em>}{item.id === "trips" && <em>{data.trips.filter((trip) => trip.status !== "Delivered").length}</em>}</button>)}</nav>
      <div className="sidebar-foot"><div className="network-card"><div className="network-orbit"><span>86%</span></div><div><strong>Network health</strong><p>{data.partners.filter((item) => item.verified).length} verified partners</p></div></div><a className="nav-item" href="/tms"><span className="nav-icon">T</span>Open SHUN LINK TMS</a><button className="nav-item"><span className="nav-icon">⚙</span>Settings</button></div>
    </aside>

    <section className="main-panel">
      <header className="topbar">
        <div><p className="eyebrow">{today}</p><h1>{view === "dashboard" ? "Good morning, Arjun." : viewTitle}</h1></div>
        <div className="top-actions">
          {searchOpen && <input className="search-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search load, lane, partner…" aria-label="Search loads, lanes and partners" />}
          <button className="icon-button" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}>⌕</button>
          <button className="icon-button has-alert" aria-label="Notifications">♢</button>
          <button className="primary-button" onClick={() => setNewIndentOpen(true)}><span>＋</span> New indent</button>
        </div>
      </header>

      {view === "dashboard" && <Dashboard data={data} openIndents={openIndents} placed={placed} grossMargin={grossMargin} onOpen={(id) => setSelectedId(id)} onNavigate={setView} />}
      {view === "mail" && <MailDesk data={data} busy={busy} onAction={runAction} />}
      {view === "leads" && <Leads data={data} />}
      {(view === "indents" || view === "placements") && <IndentWorkspace indents={filteredIndents} title={view === "indents" ? "All requirements" : "Placement control board"} onOpen={(id) => setSelectedId(id)} />}
      {view === "marketplace" && <Marketplace data={data} onOpen={(id) => setSelectedId(id)} />}
      {view === "fleet" && <FleetNetwork data={data} />}
      {view === "trips" && <Trips data={data} busy={busy} onAdvance={(tripId) => runAction({ action: "advanceTrip", tripId }, "Trip milestone updated")} />}
      {view === "finance" && <Finance data={data} margin={grossMargin} receivables={dueReceivables} payables={duePayables} busy={busy} onPaid={(id) => runAction({ action: "markPaid", id }, "Payment marked as paid")} />}
    </section>

    {newIndentOpen && <NewIndentModal busy={busy} onClose={() => setNewIndentOpen(false)} onSubmit={async (payload) => { await runAction({ action: "createIndent", ...payload }, "Indent published to your private network"); setNewIndentOpen(false); setView("indents"); }} />}
    {selected && <IndentDrawer indent={selected} data={data} busy={busy} vehicleChoices={vehicleChoices} setVehicleChoices={setVehicleChoices} onClose={() => setSelectedId(null)} onAddQuote={(payload) => runAction({ action: "addQuote", indentId: selected.id, ...payload }, "Quote added to comparison")} onAccept={(quoteId) => runAction({ action: "acceptQuote", quoteId, vehicleId: vehicleChoices[String(quoteId)] }, "Vehicle placed and trip created")} />}
    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </main>;
}

function MailDesk({ data, busy, onAction }: { data: State; busy: boolean; onAction: (payload: Record<string, unknown>, success?: string) => Promise<void> }) {
  const employees = ["Arjun K.", "Riya M.", "Sahil J."];
  const [mailboxId, setMailboxId] = useState("all");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [mailSearch, setMailSearch] = useState("");
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyMode, setReplyMode] = useState<"reply" | "note">("reply");

  const filteredThreads = useMemo(() => data.mailThreads.filter((thread) => {
    const mailboxMatches = mailboxId === "all" || thread.mailbox_id === mailboxId;
    const statusMatches = statusFilter === "All" || (statusFilter === "Active" ? thread.status !== "Resolved" : thread.status === statusFilter);
    const haystack = `${thread.subject} ${thread.contact_name} ${thread.contact_email} ${thread.company} ${thread.preview}`.toLowerCase();
    return mailboxMatches && statusMatches && haystack.includes(mailSearch.toLowerCase());
  }), [data.mailThreads, mailboxId, statusFilter, mailSearch]);
  const activeThread = filteredThreads.find((thread) => thread.id === selectedThreadId) || filteredThreads[0] || null;
  const messages = activeThread ? data.mailMessages.filter((message) => message.thread_id === activeThread.id) : [];
  const openCount = data.mailThreads.filter((thread) => thread.status !== "Resolved").length;
  const unreadCount = data.mailThreads.reduce((sum, thread) => sum + Number(thread.unread_count), 0);
  const unassignedCount = data.mailThreads.filter((thread) => thread.assigned_to === "Unassigned" && thread.status !== "Resolved").length;

  async function selectThread(thread: Row) {
    setSelectedThreadId(String(thread.id));
    if (Number(thread.unread_count) > 0) await onAction({ action: "markMailRead", threadId: thread.id });
  }

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeThread) return;
    const form = new FormData(event.currentTarget);
    await onAction({ action: "sendMailMessage", threadId: activeThread.id, body: form.get("body"), mode: replyMode, createdBy: activeThread.assigned_to === "Unassigned" ? "Arjun K." : activeThread.assigned_to }, replyMode === "note" ? "Internal note added" : "Reply saved to the delivery queue");
    event.currentTarget.reset();
  }

  async function submitCompose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await onAction({ action: "createMailThread", ...Object.fromEntries(form.entries()) }, "New conversation saved to the delivery queue");
    setComposeOpen(false);
  }

  return <section className="mail-workspace">
    <div className="mail-heading">
      <div><p className="eyebrow">SHARED COMMUNICATION HUB</p><h2>SHUN LINK Mail Desk</h2><p>Own every client and transporter conversation from first request to closure.</p></div>
      <button className="primary-button" onClick={() => setComposeOpen(true)}>＋ Compose email</button>
    </div>
    <div className="mail-summary">
      <article><span>Open conversations</span><strong>{openCount}</strong><small>Across all shared inboxes</small></article>
      <article><span>Unread messages</span><strong>{unreadCount}</strong><small>Need team attention</small></article>
      <article><span>Unassigned</span><strong>{unassignedCount}</strong><small>Waiting for an owner</small></article>
      <article className="mail-relay-card"><span>Internet mail relay</span><strong>Setup pending</strong><small>Workflow is live · external delivery will activate after provider connection</small></article>
    </div>
    <div className="mail-grid">
      <aside className="mailbox-panel">
        <button className={mailboxId === "all" ? "mailbox-row active" : "mailbox-row"} onClick={() => setMailboxId("all")}><span className="mailbox-icon all">✉</span><span><strong>All inboxes</strong><small>Unified conversations</small></span><em>{unreadCount}</em></button>
        {data.mailboxes.map((mailbox) => { const unread = data.mailThreads.filter((thread) => thread.mailbox_id === mailbox.id).reduce((sum, thread) => sum + Number(thread.unread_count), 0); return <button className={mailboxId === mailbox.id ? "mailbox-row active" : "mailbox-row"} onClick={() => setMailboxId(String(mailbox.id))} key={String(mailbox.id)}><span className={`mailbox-icon ${mailbox.color}`}>{String(mailbox.name).slice(0,1)}</span><span><strong>{mailbox.name}</strong><small>{mailbox.address}</small></span>{unread > 0 && <em>{unread}</em>}</button>; })}
        <div className="mailbox-team"><p>TEAM COVERAGE</p>{employees.map((employee, index) => <div key={employee}><span>{employee.split(" ").map((part) => part[0]).join("")}</span><strong>{employee}</strong><i className={index === 2 ? "away" : ""} /></div>)}</div>
      </aside>
      <section className="thread-panel">
        <div className="thread-tools"><label><span>⌕</span><input value={mailSearch} onChange={(event) => setMailSearch(event.target.value)} placeholder="Search mail…" aria-label="Search mail" /></label><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter conversation status"><option>Active</option><option>All</option><option>Open</option><option>Pending</option><option>Resolved</option></select></div>
        <div className="thread-list">{filteredThreads.map((thread) => <button key={String(thread.id)} className={activeThread?.id === thread.id ? "thread-row active" : "thread-row"} onClick={() => void selectThread(thread)}><span className="thread-avatar">{String(thread.contact_name || thread.contact_email).split(" ").map((part) => part[0]).join("").slice(0,2).toUpperCase()}</span><span className="thread-copy"><span><strong>{thread.contact_name || thread.contact_email}</strong><time>{mailTime(String(thread.last_message_at))}</time></span><b>{thread.subject}</b><small>{thread.preview}</small><span className="thread-tags"><i className={`priority-${String(thread.priority).toLowerCase()}`}>{thread.priority}</i>{thread.linked_id && <i>{thread.linked_type}: {thread.linked_id}</i>}<i>{thread.assigned_to}</i></span></span>{Number(thread.unread_count) > 0 && <em className="unread-badge">{thread.unread_count}</em>}</button>)}</div>
        {!filteredThreads.length && <Empty title="No conversations found" note="Try another inbox, status or search term." />}
      </section>
      <section className="conversation-panel">
        {activeThread ? <>
          <header className="conversation-head"><div><p>{activeThread.mailbox_address}</p><h3>{activeThread.subject}</h3><span>{activeThread.contact_name} · {activeThread.contact_email}</span></div><div className="conversation-controls"><select value={String(activeThread.assigned_to)} onChange={(event) => void onAction({ action: "updateMailThread", threadId: activeThread.id, assignedTo: event.target.value }, "Conversation assigned")} aria-label="Assign conversation"><option>Unassigned</option>{employees.map((employee) => <option key={employee}>{employee}</option>)}</select><select value={String(activeThread.status)} onChange={(event) => void onAction({ action: "updateMailThread", threadId: activeThread.id, status: event.target.value }, "Conversation status updated")} aria-label="Conversation status"><option>Open</option><option>Pending</option><option>Resolved</option></select></div></header>
          <div className="linked-record"><span>↗</span><div><strong>{activeThread.linked_type ? `${activeThread.linked_type} linked` : "No operational record linked"}</strong><small>{activeThread.linked_id || "Connect this conversation to a lead, indent or trip when needed."}</small></div>{activeThread.linked_id && <b>{activeThread.linked_id}</b>}</div>
          <div className="message-stream">{messages.map((message) => <article className={`mail-message ${message.direction}`} key={String(message.id)}><div className="message-meta"><span className="message-avatar">{String(message.sender_name || message.created_by).split(" ").map((part) => part[0]).join("").slice(0,2)}</span><div><strong>{message.direction === "note" ? `${message.created_by} · internal note` : message.sender_name}</strong><small>{message.direction === "inbound" ? `From ${message.from_email}` : message.direction === "outbound" ? `To ${message.to_email}` : "Visible only to SHUN LINK employees"}</small></div><time>{mailTime(String(message.created_at))}</time></div><p>{message.body}</p><span className="delivery-state">{message.delivery_status}</span></article>)}</div>
          <form className="reply-box" onSubmit={submitReply}><div className="reply-tabs"><button type="button" className={replyMode === "reply" ? "active" : ""} onClick={() => setReplyMode("reply")}>↩ Reply</button><button type="button" className={replyMode === "note" ? "active note" : ""} onClick={() => setReplyMode("note")}>◉ Internal note</button></div><textarea name="body" required placeholder={replyMode === "note" ? "Add a note for your team…" : `Reply to ${activeThread.contact_name || activeThread.contact_email}…`} /><div><span>{replyMode === "reply" ? `From ${activeThread.mailbox_address}` : "Only employees can see this note"}</span><button className="primary-button" disabled={busy}>{busy ? "Saving…" : replyMode === "note" ? "Add note" : "Queue reply"} →</button></div></form>
        </> : <Empty title="Select a conversation" note="Choose a message from the inbox to view the full history." />}
      </section>
    </div>
    {composeOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setComposeOpen(false); }}><section className="modal mail-compose" role="dialog" aria-modal="true" aria-labelledby="compose-title"><div className="modal-head"><div><p className="eyebrow">NEW CONVERSATION</p><h2 id="compose-title">Compose email</h2></div><button onClick={() => setComposeOpen(false)} aria-label="Close">×</button></div><form onSubmit={submitCompose}><div className="form-grid"><label>From<select name="mailboxId" required defaultValue="MBX-OPS">{data.mailboxes.map((mailbox) => <option value={String(mailbox.id)} key={String(mailbox.id)}>{mailbox.address}</option>)}</select></label><label>Assign to<select name="assignedTo" defaultValue="Arjun K."><option>Unassigned</option>{employees.map((employee) => <option key={employee}>{employee}</option>)}</select></label><label>Contact name<input name="contactName" placeholder="Priya Menon" /></label><label>Recipient email<input name="toEmail" type="email" placeholder="name@company.com" required /></label><label className="wide">Company<input name="company" placeholder="Customer or transport partner" /></label><label className="wide">Subject<input name="subject" placeholder="Vehicle placement update" required /></label><label>Link type<select name="linkedType"><option value="">No link</option><option>Lead</option><option>Customer</option><option>Indent</option><option>Trip</option><option>Invoice</option></select></label><label>Record ID<input name="linkedId" placeholder="IND-2408" /></label><label className="wide">Message<textarea name="body" placeholder="Write your message…" required /></label></div><div className="modal-actions"><span className="compose-note">Saved safely; external delivery starts after the mail relay is connected.</span><button type="button" className="secondary-button" onClick={() => setComposeOpen(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Queue email"}</button></div></form></section></div>}
  </section>;
}

function Leads({ data }: { data: State }) {
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">PUBLIC WEBSITE</p><h2>Client enquiries</h2><p>Truck requests and network enquiries captured from shunlink.in.</p></div><span className="count-chip">{data.leads.length} enquiries</span></div>
    <article className="panel"><div className="table-wrap"><table><thead><tr><th>Received</th><th>Contact</th><th>Requirement</th><th>Role</th><th>Status</th></tr></thead><tbody>{data.leads.map((lead) => <tr key={String(lead.id)}><td><strong>{dateTime(String(lead.created_at))}</strong><span>{lead.id}</span></td><td><strong>{lead.name || lead.company || "Website visitor"}</strong><span>{lead.phone}</span></td><td><strong>{lead.origin && lead.destination ? `${lead.origin} → ${lead.destination}` : lead.company || "General enquiry"}</strong><span>{lead.vehicle_type || lead.message || lead.kind}</span></td><td><strong>{lead.role || (lead.kind === "truck_request" ? "Shipper" : "Network")}</strong></td><td><Pill>{String(lead.status)}</Pill></td></tr>)}</tbody></table></div>{!data.leads.length && <Empty title="No enquiries yet" note="New website requests will appear here automatically." />}</article>
  </section>;
}

function Dashboard({ data, openIndents, placed, grossMargin, onOpen, onNavigate }: { data: State; openIndents: Row[]; placed: number; grossMargin: number; onOpen: (id: string) => void; onNavigate: (view: View) => void }) {
  const urgent = openIndents.filter((item) => item.priority === "Urgent" || item.priority === "High");
  return <>
    {urgent.length > 0 && <section className="attention-strip"><div className="attention-copy"><span className="pulse-dot" /><div><strong>{urgent.length} placements need attention</strong><p>Priority requirements are approaching their reporting SLA.</p></div></div><button className="text-button" onClick={() => onNavigate("placements")}>Review queue <span>→</span></button></section>}
    <section className="metrics-grid" aria-label="Operational summary">
      <article className="metric-card hero-metric"><div className="metric-head"><span>Open requirements</span><i>◎</i></div><div className="metric-value">{openIndents.length}</div><div className="metric-foot"><span className="up">↑ Live</span> across your network</div><div className="mini-bars" aria-hidden="true">{[24,38,30,48,40,67,78,61,88,72,95,82].map((height,index)=><span key={index} style={{height:`${height}%`}} />)}</div></article>
      <article className="metric-card"><div className="metric-head"><span>Placement coverage</span><i>◇</i></div><div className="metric-value">{placed}<span className="metric-unit"> / {data.indents.length}</span></div><div className="progress"><span style={{width:`${data.indents.length ? placed / data.indents.length * 100 : 0}%`}} /></div><div className="metric-foot"><b>{data.indents.length ? Math.round(placed / data.indents.length * 100) : 0}%</b> placement efficiency</div></article>
      <article className="metric-card"><div className="metric-head"><span>Gross margin</span><i>₹</i></div><div className="metric-value">{shortMoney(grossMargin)}</div><div className="metric-foot"><span className="up">Protected</span> from buy / sell rates</div><div className="margin-note"><span>Average / placed load</span><b>{money(placed ? grossMargin / placed : 0)}</b></div></article>
      <article className="metric-card"><div className="metric-head"><span>Active trips</span><i>⌁</i></div><div className="metric-value">{data.trips.filter((item) => item.status !== "Delivered").length}</div><div className="trip-status"><span><i className="status-dot green" />{data.trips.filter((item) => String(item.tracking_status).includes("Live")).length} moving</span><span><i className="status-dot amber" />{data.trips.filter((item) => item.status === "At destination").length} unloading</span></div></article>
    </section>
    <section className="content-grid"><article className="panel placements-panel"><div className="panel-heading"><div><p className="eyebrow">LIVE OPERATIONS</p><h2>Placement queue</h2></div><button className="filter-button" onClick={() => onNavigate("placements")}>All requirements →</button></div><IndentTable indents={openIndents.slice(0,4)} onOpen={onOpen} /></article>
      <aside className="panel lane-panel"><div className="panel-heading"><div><p className="eyebrow">NETWORK SIGNAL</p><h2>Supply by lane</h2></div><button className="more-button">•••</button></div><div className="lane-list"><div><span className="lane-rank">01</span><p><strong>Pune → Chennai</strong><small>18 matching trucks</small></p><span className="supply high">Strong</span></div><div><span className="lane-rank">02</span><p><strong>Mumbai → Delhi</strong><small>11 matching trucks</small></p><span className="supply medium">Medium</span></div><div><span className="lane-rank">03</span><p><strong>Ahmedabad → Hosur</strong><small>4 matching trucks</small></p><span className="supply low">Tight</span></div></div><div className="verified-note"><span>✓</span><div><strong>{data.partners.filter((item) => item.verified).length} partners ready to place</strong><p>Verified documents and performance history available.</p></div></div></aside>
    </section>
  </>;
}

function IndentWorkspace({ indents, title, onOpen }: { indents: Row[]; title: string; onOpen: (id: string) => void }) {
  const stages = ["Sourcing", "Quotes open", "Vehicle proposed", "Placed", "Active", "Delivered"];
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">PLACEMENT LIFECYCLE</p><h2>{title}</h2><p>Control every requirement from customer request to vehicle reporting.</p></div><span className="count-chip">{indents.length} records</span></div>
    <div className="stage-strip">{stages.map((stage) => <div key={stage}><span>{indents.filter((item) => item.status === stage).length}</span><small>{stage}</small></div>)}</div>
    <article className="panel"><IndentTable indents={indents} onOpen={onOpen} /></article>
  </section>;
}

function IndentTable({ indents, onOpen }: { indents: Row[]; onOpen: (id: string) => void }) {
  if (!indents.length) return <Empty title="No requirements found" note="Create a new indent or adjust your search." />;
  return <div className="table-wrap"><table><thead><tr><th>Requirement</th><th>Lane & vehicle</th><th>Status</th><th>Reporting</th><th>Commercial</th><th /></tr></thead><tbody>{indents.map((item) => <tr key={String(item.id)} onClick={() => onOpen(String(item.id))} className="clickable-row"><td><strong>{item.id}</strong><span>{item.customer}</span></td><td><strong>{item.origin} → {item.destination}</strong><span>{item.vehicle_type} · {item.weight_tonnes} MT</span></td><td><Pill>{String(item.status)}</Pill><span>{item.quote_count} quote(s)</span></td><td><strong>{dateTime(String(item.reporting_at))}</strong><span>{item.priority} priority</span></td><td><strong>{money(Number(item.sell_rate))}</strong><span>{Number(item.buy_rate) ? `${money(Number(item.sell_rate)-Number(item.buy_rate))} margin` : "Buy rate pending"}</span></td><td><button className="row-button" aria-label={`Open ${item.id}`}>→</button></td></tr>)}</tbody></table></div>;
}

function Marketplace({ data, onOpen }: { data: State; onOpen: (id: string) => void }) {
  const loads = data.indents.filter((item) => ["Sourcing", "Quotes open"].includes(String(item.status)));
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">PRIVATE MARKETPLACE</p><h2>Loads open to your network</h2><p>Only approved transport partners can see and quote these requirements.</p></div><span className="security-chip">◉ Relationship protected</span></div>
    <div className="load-card-grid">{loads.map((load) => { const related = data.quotes.filter((quote) => quote.indent_id === load.id); return <article className="load-card" key={String(load.id)}><div className="load-card-top"><Pill tone={load.priority === "Urgent" ? "amber" : "slate"}>{String(load.priority)}</Pill><span>{load.id}</span></div><h3>{load.origin} <span>→</span> {load.destination}</h3><p>{load.vehicle_type} · {load.material} · {load.weight_tonnes} MT</p><div className="load-card-stats"><span><small>Reporting</small><strong>{dateTime(String(load.reporting_at))}</strong></span><span><small>Target sell</small><strong>{money(Number(load.sell_rate))}</strong></span></div><div className="quote-signal"><div>{related.slice(0,3).map((quote) => <span key={String(quote.id)}>{String(quote.partner_name).split(" ").map((x) => x[0]).join("").slice(0,2)}</span>)}</div><p><strong>{related.length}</strong> bids received</p></div><button className="card-action" onClick={() => onOpen(String(load.id))}>Compare & negotiate <span>→</span></button></article>; })}</div>
  </section>;
}

function FleetNetwork({ data }: { data: State }) {
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">PRIVATE SUPPLY NETWORK</p><h2>Transport partners & vehicles</h2><p>Availability, KYC confidence and lane performance in one workspace.</p></div><span className="count-chip">{data.vehicles.filter((item) => item.availability === "Available").length} trucks available</span></div>
    <div className="fleet-layout"><article className="panel"><div className="panel-heading"><div><p className="eyebrow">PARTNERS</p><h2>Verified network</h2></div></div><div className="partner-list">{data.partners.map((partner) => <div className="partner-row" key={String(partner.id)}><span className="partner-avatar">{String(partner.name).split(" ").map((x)=>x[0]).join("").slice(0,2)}</span><div><strong>{partner.name} {Boolean(partner.verified) && <i>✓</i>}</strong><p>{partner.city} · {partner.fleet_size} vehicles · {partner.preferred_lanes}</p></div><div className="partner-score"><strong>{Number(partner.rating)/10}</strong><small>★ rating</small></div><div className="partner-score"><strong>{partner.on_time_rate}%</strong><small>on time</small></div><Pill>{String(partner.status)}</Pill></div>)}</div></article>
      <article className="panel"><div className="panel-heading"><div><p className="eyebrow">LIVE AVAILABILITY</p><h2>Vehicle board</h2></div></div><div className="vehicle-grid">{data.vehicles.map((vehicle) => <div className="vehicle-card" key={String(vehicle.id)}><div><strong>{vehicle.id}</strong><Pill>{String(vehicle.availability)}</Pill></div><h4>{vehicle.type}</h4><p>{vehicle.capacity} · {vehicle.current_city}</p><div className="driver-line"><span>{String(vehicle.driver_name).split(" ").map((x)=>x[0]).join("").slice(0,2)}</span><p><strong>{vehicle.driver_name}</strong><small>{vehicle.partner_name}</small></p></div><div className="doc-line"><span className={vehicle.document_status === "Verified" ? "ok" : "warn"}>●</span>{vehicle.document_status} documents</div></div>)}</div></article></div>
  </section>;
}

function Trips({ data, busy, onAdvance }: { data: State; busy: boolean; onAdvance: (id: string) => void }) {
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">CONTROL TOWER</p><h2>Trip execution</h2><p>Track milestones, drivers, documents and delivery from one timeline.</p></div><span className="live-chip"><i /> LIVE NETWORK</span></div><div className="trip-grid">{data.trips.map((trip) => { const docs = data.documents.filter((doc) => doc.trip_id === trip.id); const atEnd = Number(trip.milestone_index) >= data.milestones.length-1; return <article className="trip-card" key={String(trip.id)}><div className="trip-head"><div><span>{trip.id} · {trip.customer}</span><h3>{trip.origin} <b>→</b> {trip.destination}</h3></div><Pill>{String(trip.status)}</Pill></div><div className="trip-meta"><span><small>Vehicle</small><strong>{trip.vehicle_id}</strong></span><span><small>Driver</small><strong>{trip.driver_name}</strong></span><span><small>ETA</small><strong>{dateTime(String(trip.eta))}</strong></span><span><small>Tracking</small><strong>{trip.tracking_status}</strong></span></div><div className="milestone-track">{data.milestones.map((milestone,index) => <div className={index <= Number(trip.milestone_index) ? "done" : ""} key={milestone}><i>{index < Number(trip.milestone_index) ? "✓" : index+1}</i><span>{milestone}</span></div>)}</div><div className="trip-foot"><div className="doc-chips">{docs.length ? docs.map((doc) => <span key={String(doc.id)}>▤ {doc.kind}</span>) : <span>No documents yet</span>}</div><button className="secondary-button" disabled={busy || atEnd} onClick={() => onAdvance(String(trip.id))}>{atEnd ? "Trip closed" : `Mark ${data.milestones[Number(trip.milestone_index)+1]}`} →</button></div></article>; })}</div></section>;
}

function Finance({ data, margin, receivables, payables, busy, onPaid }: { data: State; margin: number; receivables: number; payables: number; busy: boolean; onPaid: (id: string) => void }) {
  return <section className="workspace-content"><div className="section-intro"><div><p className="eyebrow">BROKER PASSBOOK</p><h2>Finance & settlements</h2><p>Protect margins and close customer and transporter dues faster.</p></div><span className="security-chip">₹ Commercials private</span></div><div className="finance-cards"><article><span>Customer receivables</span><strong>{shortMoney(receivables)}</strong><small>{data.ledger.filter((x)=>x.entry_type === "Receivable" && x.status !== "Paid").length} invoices open</small></article><article><span>Transporter payables</span><strong>{shortMoney(payables)}</strong><small>{data.ledger.filter((x)=>x.entry_type === "Payable" && x.status !== "Paid").length} settlements open</small></article><article className="margin-card"><span>Protected gross margin</span><strong>{shortMoney(margin)}</strong><small>{receivables ? Math.round(margin / receivables * 100) : 0}% blended margin</small></article></div>
    <article className="panel"><div className="panel-heading"><div><p className="eyebrow">TRANSACTIONS</p><h2>Trip-wise ledger</h2></div></div><div className="table-wrap"><table><thead><tr><th>Reference</th><th>Counterparty</th><th>Type</th><th>Amount</th><th>Due</th><th>Status</th><th /></tr></thead><tbody>{data.ledger.map((entry)=><tr key={String(entry.id)}><td><strong>{entry.id}</strong><span>{entry.indent_id}</span></td><td><strong>{entry.counterparty}</strong><span>{entry.reference}</span></td><td><Pill tone={entry.entry_type === "Receivable" ? "green" : "blue"}>{String(entry.entry_type)}</Pill></td><td><strong>{money(Number(entry.amount))}</strong></td><td><strong>{new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short"}).format(new Date(String(entry.due_at)))}</strong></td><td><Pill>{String(entry.status)}</Pill></td><td>{entry.status !== "Paid" && <button className="row-action" disabled={busy} onClick={() => onPaid(String(entry.id))}>Mark paid</button>}</td></tr>)}</tbody></table></div></article></section>;
}

function NewIndentModal({ busy, onClose, onSubmit }: { busy: boolean; onClose: () => void; onSubmit: (payload: Record<string, unknown>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); onSubmit(Object.fromEntries(form.entries())); }
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="new-indent-title"><div className="modal-head"><div><p className="eyebrow">NEW REQUIREMENT</p><h2 id="new-indent-title">Create customer indent</h2></div><button onClick={onClose} aria-label="Close">×</button></div><form onSubmit={submit}><div className="form-grid"><label className="wide">Customer<input name="customer" placeholder="e.g. Apex Steel" required /></label><label>Origin<input name="origin" placeholder="Pune" required /></label><label>Destination<input name="destination" placeholder="Chennai" required /></label><label>Vehicle type<select name="vehicleType" defaultValue="32 ft MXL"><option>32 ft MXL</option><option>32 ft SXL</option><option>22 ft closed</option><option>Open 14 tyre</option><option>Container 20 ft</option></select></label><label>Material<input name="material" placeholder="General cargo" /></label><label>Weight (MT)<input name="weightTonnes" type="number" min="0" defaultValue="18" /></label><label>Vehicles<input name="vehiclesRequired" type="number" min="1" defaultValue="1" /></label><label>Customer sell rate (₹)<input name="sellRate" type="number" min="0" placeholder="72000" /></label><label>Reporting date & time<input name="reportingAt" type="datetime-local" required /></label><label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Urgent</option></select></label><label>Owner<select name="owner"><option>AK</option><option>RM</option><option>SJ</option></select></label><label className="wide">Instructions<textarea name="notes" placeholder="Loading, document or vehicle instructions" /></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Publishing…" : "Publish to private network"}</button></div></form></section></div>;
}

function IndentDrawer({ indent, data, busy, vehicleChoices, setVehicleChoices, onClose, onAddQuote, onAccept }: { indent: Row; data: State; busy: boolean; vehicleChoices: Record<string,string>; setVehicleChoices: (value: Record<string,string>) => void; onClose: () => void; onAddQuote: (payload: Record<string,unknown>) => void; onAccept: (quoteId: number) => void }) {
  const quotes = data.quotes.filter((quote) => quote.indent_id === indent.id);
  function submitQuote(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); onAddQuote(Object.fromEntries(form.entries())); event.currentTarget.reset(); }
  // The non-interactive backdrop only detects pointer events outside the drawer.
  // eslint-disable-next-line jsx-a11y/no-static-element-interactions
  return <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><aside className="drawer" role="dialog" aria-modal="true"><div className="drawer-head"><div><p className="eyebrow">{indent.id} · {indent.customer}</p><h2>{indent.origin} → {indent.destination}</h2></div><button onClick={onClose} aria-label="Close">×</button></div><div className="drawer-body"><div className="detail-hero"><Pill>{String(indent.status)}</Pill><span>{indent.priority} priority</span><h3>{indent.vehicle_type} · {indent.weight_tonnes} MT</h3><p>{indent.material} · Reporting {dateTime(String(indent.reporting_at))}</p></div><div className="commercial-box"><div><span>Customer sell</span><strong>{money(Number(indent.sell_rate))}</strong></div><div><span>Selected buy</span><strong>{Number(indent.buy_rate) ? money(Number(indent.buy_rate)) : "Pending"}</strong></div><div className="highlight"><span>Protected margin</span><strong>{Number(indent.buy_rate) ? money(Number(indent.sell_rate)-Number(indent.buy_rate)) : "—"}</strong></div></div><section className="quote-section"><div className="subheading"><div><p className="eyebrow">LIVE BIDDING</p><h3>Quote comparison</h3></div><span>{quotes.length} received</span></div>{quotes.map((quote) => { const vehicles = data.vehicles.filter((vehicle) => vehicle.partner_id === quote.partner_id && vehicle.availability === "Available"); return <article className={`quote-row ${quote.status === "Accepted" ? "accepted" : ""}`} key={String(quote.id)}><div className="quote-main"><span className="partner-avatar">{String(quote.partner_name).split(" ").map((x)=>x[0]).join("").slice(0,2)}</span><div><strong>{quote.partner_name}</strong><p>★ {Number(quote.rating)/10} · {quote.on_time_rate}% on-time</p></div><div><strong>{money(Number(quote.amount))}</strong><p>{dateTime(String(quote.reporting_at))}</p></div></div>{quote.status === "Open" && <div className="quote-actions"><select value={vehicleChoices[String(quote.id)] || ""} onChange={(event) => setVehicleChoices({...vehicleChoices,[String(quote.id)]:event.target.value})}><option value="">Select available vehicle</option>{vehicles.map((vehicle) => <option value={String(vehicle.id)} key={String(vehicle.id)}>{vehicle.id} · {vehicle.type}</option>)}</select><button disabled={busy || !vehicleChoices[String(quote.id)]} onClick={() => onAccept(Number(quote.id))}>Accept & place</button></div>}{quote.status !== "Open" && <Pill>{String(quote.status)}</Pill>}</article>; })}<form className="add-quote" onSubmit={submitQuote}><select name="partnerId" required defaultValue=""><option value="" disabled>Add transporter quote…</option>{data.partners.map((partner)=><option value={String(partner.id)} key={String(partner.id)}>{partner.name}</option>)}</select><input name="amount" type="number" placeholder="Buy rate ₹" required /><input name="reportingAt" type="datetime-local" required /><button disabled={busy}>＋ Add</button></form></section><section className="audit-note"><span>▣</span><div><strong>Relationship protection active</strong><p>Customer sell rate and supplier contact controls remain internal to your brokerage workspace.</p></div></section></div></aside></div>;
}

function Empty({ title, note }: { title: string; note: string }) { return <div className="empty"><span>◎</span><strong>{title}</strong><p>{note}</p></div>; }
