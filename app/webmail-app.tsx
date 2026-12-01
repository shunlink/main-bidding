"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type MailRow = Record<string, string | number | null>;
type WebmailState = { user: { id: string; name: string; email: string }; mailbox: MailRow | null; threads: MailRow[]; messages: MailRow[]; team: MailRow[]; externalDeliveryConfigured: boolean };
type Folder = "inbox" | "unread" | "starred" | "sent" | "archive";

const emptyState: WebmailState = { user: { id: "", name: "", email: "" }, mailbox: null, threads: [], messages: [], team: [], externalDeliveryConfigured: false };

function displayTime(value: string) {
  const date = new Date(`${value}${value.includes("T") || value.endsWith("Z") ? "" : "Z"}`);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit" }).format(date);
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(date);
}

function initials(value: string) {
  return value.split(/[\s@._-]+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export default function WebmailApp() {
  const [state, setState] = useState<WebmailState>(emptyState);
  const [checking, setChecking] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [folder, setFolder] = useState<Folder>("inbox");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const load = useCallback(async () => {
    const result = await fetch("/api/webmail", { cache: "no-store" });
    if (result.status === 401) { setSignedIn(false); return false; }
    const payload = await result.json() as WebmailState & { error?: string };
    if (!result.ok) throw new Error(payload.error || "Could not load webmail");
    setState(payload); setSignedIn(true); return true;
  }, []);

  useEffect(() => { let active = true; async function loadInitialMailbox() { try { const result = await fetch("/api/webmail", { cache: "no-store" }); if (result.status === 401) { if (active) setSignedIn(false); return; } const payload = await result.json() as WebmailState & { error?: string }; if (!result.ok) throw new Error(payload.error || "Could not load webmail"); if (active) { setState(payload); setSignedIn(true); } } catch (reason) { if (active) setError(reason instanceof Error ? reason.message : "Could not load webmail"); } finally { if (active) setChecking(false); } } void loadInitialMailbox(); return () => { active = false; }; }, []);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 3200); return () => window.clearTimeout(timer); }, [toast]);

  async function post(payload: Record<string, unknown>) {
    const result = await fetch("/api/webmail", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const body = await result.json() as { error?: string; result?: { deliveryStatus?: string } };
    if (!result.ok) { if (result.status === 401) setSignedIn(false); throw new Error(body.error || "Webmail action failed"); }
    return body;
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoginBusy(true); setError("");
    try { const form = new FormData(event.currentTarget); await post({ action: "login", loginId: form.get("loginId"), password: form.get("password") }); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not sign in"); }
    finally { setLoginBusy(false); }
  }

  async function logout() {
    setProfileOpen(false); await post({ action: "logout" }); setState(emptyState); setSignedIn(false);
  }

  async function action(payload: Record<string, unknown>, success: string) {
    setBusy(true);
    try {
      const result = await post(payload); await load();
      const status = result.result?.deliveryStatus;
      setToast(status ? status === "Queued" ? `${success} saved · Queued for external delivery` : `${success} sent · ${status}` : success);
      return true;
    }
    catch (reason) { setToast(reason instanceof Error ? reason.message : "Action failed"); return false; }
    finally { setBusy(false); }
  }

  const visibleThreads = useMemo(() => state.threads.filter((thread) => {
    if (folder === "unread" && !Number(thread.unread_count)) return false;
    if (folder === "starred" && !Number(thread.starred)) return false;
    if (folder === "sent" && thread.last_direction !== "outbound") return false;
    if (folder === "archive" ? !Number(thread.archived) : Number(thread.archived)) return false;
    const haystack = `${thread.contact_name} ${thread.contact_email} ${thread.subject} ${thread.preview}`.toLowerCase();
    return haystack.includes(search.toLowerCase());
  }), [state.threads, folder, search]);
  const activeThread = visibleThreads.find((thread) => thread.id === selectedId) || visibleThreads[0] || null;
  const threadMessages = activeThread ? state.messages.filter((message) => message.thread_id === activeThread.id) : [];
  const unread = state.threads.reduce((total, thread) => total + Number(thread.unread_count), 0);
  const starred = state.threads.filter((thread) => Number(thread.starred)).length;
  const sent = state.threads.filter((thread) => thread.last_direction === "outbound" && !Number(thread.archived)).length;
  const archived = state.threads.filter((thread) => Number(thread.archived)).length;

  async function openThread(thread: MailRow) {
    setSelectedId(String(thread.id));
    if (Number(thread.unread_count)) await action({ action: "updateThread", threadId: thread.id, markRead: true }, "Message marked as read");
  }

  async function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    if (await action({ action: "compose", ...Object.fromEntries(form.entries()) }, "Message")) setComposeOpen(false);
  }

  async function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!activeThread) return; const form = new FormData(event.currentTarget);
    if (await action({ action: "reply", threadId: activeThread.id, body: form.get("body") }, "Reply")) event.currentTarget.reset();
  }

  if (checking) return <main className="webmail-loading"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={190} height={70} priority /><span /><p>Opening your secure mailbox…</p></main>;

  if (!signedIn) return <main className="webmail-login"><section className="webmail-login-brand"><div><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={210} height={78} priority /><span>EMPLOYEE WEBMAIL</span></div><div><p>Private communication for the people who keep freight moving.</p><div className="login-signal"><i /><span><strong>Secure employee access</strong><small>Individual mailbox · private session · protected history</small></span></div></div><footer>mail.shunlink.in · SHUN LINK internal systems</footer></section><section className="webmail-login-form"><form onSubmit={login}><p className="eyebrow">WELCOME BACK</p><h1>Sign in to Webmail</h1><p>Use your SHUN LINK email ID and password.</p><label>Login ID<input name="loginId" autoComplete="username" placeholder="name@shunlink.in" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required /></label>{error && <div className="webmail-error">{error}</div>}<button disabled={loginBusy}>{loginBusy ? "Signing in…" : "Sign in securely"}<span>→</span></button><div className="login-help"><span>Authorized employees only</span><span>Sessions expire after 12 hours</span></div></form></section></main>;

  return <main className="webmail-shell">
    <aside className="webmail-sidebar"><div className="webmail-brand"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={150} height={50} priority /><span>WEBMAIL</span></div><button className="webmail-compose-button" onClick={() => setComposeOpen(true)}>＋ <span>Compose</span></button><nav aria-label="Mail folders"><button className={folder === "inbox" ? "active" : ""} onClick={() => setFolder("inbox")}><span>▣</span>Inbox<em>{unread}</em></button><button className={folder === "unread" ? "active" : ""} onClick={() => setFolder("unread")}><span>●</span>Unread<em>{unread}</em></button><button className={folder === "starred" ? "active" : ""} onClick={() => setFolder("starred")}><span>☆</span>Starred<em>{starred}</em></button><button className={folder === "sent" ? "active" : ""} onClick={() => setFolder("sent")}><span>↗</span>Sent<em>{sent}</em></button><button className={folder === "archive" ? "active" : ""} onClick={() => setFolder("archive")}><span>□</span>Archive<em>{archived}</em></button></nav><div className="webmail-team"><p>SHUN LINK TEAM</p>{state.team.map((member) => <div key={String(member.id)}><span>{initials(String(member.name))}</span><p><strong>{member.name}</strong><small>{member.email}</small></p><i /></div>)}</div><div className="relay-status"><i /><span><strong>{state.externalDeliveryConfigured ? "External delivery live" : "Internal delivery live"}</strong><small>{state.externalDeliveryConfigured ? "Resend connected · delivery tracking active" : "Resend activation pending"}</small></span></div></aside>
    <section className="webmail-list"><header><div><p className="eyebrow">{folder.toUpperCase()}</p><h1>{folder === "inbox" ? "Your inbox" : folder[0].toUpperCase() + folder.slice(1)}</h1></div><label><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search mail" aria-label="Search mail" /></label></header><div className="webmail-thread-list">{visibleThreads.map((thread) => <button className={activeThread?.id === thread.id ? "active" : ""} onClick={() => void openThread(thread)} key={String(thread.id)}><span className="webmail-thread-avatar">{initials(String(thread.contact_name || thread.contact_email))}</span><span className="webmail-thread-body"><span><strong>{thread.contact_name || thread.contact_email}</strong><time>{displayTime(String(thread.last_message_at))}</time></span><b>{thread.subject}</b><small>{thread.preview}</small><span className="webmail-thread-meta"><i>{thread.last_direction === "outbound" ? "Sent" : "Inbox"}</i>{thread.linked_type && <i>{thread.linked_type}</i>}</span></span>{Number(thread.unread_count) > 0 && <em className="webmail-unread">{thread.unread_count}</em>}</button>)}</div>{!visibleThreads.length && <div className="webmail-empty"><span>◎</span><strong>No messages here</strong><p>Your mailbox is clear.</p></div>}</section>
    <section className="webmail-reader">{activeThread ? <><header><div><p>{state.user.email}</p><h2>{activeThread.subject}</h2><span>{activeThread.contact_name} · {activeThread.contact_email}</span></div><div><button className={Number(activeThread.starred) ? "selected" : ""} aria-label="Star conversation" onClick={() => void action({ action: "updateThread", threadId: activeThread.id, starred: !Number(activeThread.starred) }, Number(activeThread.starred) ? "Removed from starred" : "Added to starred")}>☆</button><button aria-label="Archive conversation" onClick={() => void action({ action: "updateThread", threadId: activeThread.id, archived: !Number(activeThread.archived) }, "Conversation moved")}>□</button></div></header><div className="webmail-message-stream">{threadMessages.map((message) => <article className={message.direction === "outbound" ? "outbound" : "inbound"} key={String(message.id)}><div><span>{initials(String(message.sender_name || message.from_email))}</span><p><strong>{message.sender_name}</strong><small>{message.direction === "outbound" ? `To ${message.to_email}` : `From ${message.from_email}`}</small></p><time>{displayTime(String(message.created_at))}</time></div><p>{message.body}</p><footer>{message.delivery_status}{message.delivery_error ? ` · ${message.delivery_error}` : ""}</footer></article>)}</div><form className="webmail-reply" onSubmit={reply}><div><strong>Reply to {activeThread.contact_name || activeThread.contact_email}</strong><span>From {state.user.email}</span></div><textarea name="body" placeholder="Write your reply…" required /><footer><span>{String(activeThread.contact_email).endsWith("@shunlink.in") ? "Delivered instantly inside SHUN LINK" : state.externalDeliveryConfigured ? "Sent securely through Resend with delivery tracking" : "External delivery activates after Resend verification"}</span><button disabled={busy}>{busy ? "Saving…" : "Send reply"} →</button></footer></form></> : <div className="webmail-reader-empty"><span>✉</span><h2>Select a message</h2><p>Choose a conversation to read and reply.</p></div>}</section>
    <div className="webmail-profile"><button onClick={() => setProfileOpen(!profileOpen)}><span>{initials(state.user.name)}</span><p><strong>{state.user.name}</strong><small>{state.user.email}</small></p><i>⌄</i></button>{profileOpen && <div><span>Signed in as</span><strong>{state.user.email}</strong><button onClick={() => void logout()}>Sign out</button></div>}</div>
    {composeOpen && <div className="webmail-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setComposeOpen(false); }}><section className="webmail-modal" role="dialog" aria-modal="true" aria-labelledby="new-email-title"><header><div><p className="eyebrow">NEW MESSAGE</p><h2 id="new-email-title">Compose email</h2></div><button onClick={() => setComposeOpen(false)} aria-label="Close">×</button></header><form onSubmit={compose}><label>From<input value={state.user.email} disabled /></label><label>To<input name="toEmail" type="email" list="team-emails" placeholder="recipient@company.com" required /><datalist id="team-emails">{state.team.filter((member) => member.email !== state.user.email).map((member) => <option value={String(member.email)} key={String(member.id)}>{member.name}</option>)}</datalist></label><label>Subject<input name="subject" placeholder="Subject" required /></label><label>Message<textarea name="body" placeholder="Write your message…" required /></label><div><span>{state.externalDeliveryConfigured ? "Internal and external delivery are active." : "Employee-to-employee mail delivers instantly."}</span><button type="button" onClick={() => setComposeOpen(false)}>Cancel</button><button disabled={busy}>{busy ? "Saving…" : "Send message"} →</button></div></form></section></div>}
    {toast && <div className="webmail-toast">✓ {toast}</div>}
  </main>;
}
