import { env } from "./cloudflare-env";
import { ensureCoreData } from "./core";
import { normalizeReplySubject, parseMailboxAddress, readableEmailBody, mapResendDeliveryStatus, resendDeliveryError } from "./resend-helpers.mjs";
import { EmailProviderError, externalMailConfigured, retrieveResendEmail, sendResendEmail, type ResendWebhookEvent } from "./resend-provider";

type EmployeeSeed = { id: string; name: string; email: string; mailboxId: string; color: string; envKey: string };

const employees: EmployeeSeed[] = [
  { id: "USR-HRITESH", name: "Hritesh", email: "hritesh@shunlink.in", mailboxId: "MBX-HRITESH", color: "blue", envKey: "WEBMAIL_HRITESH_HASH" },
  { id: "USR-GAURAV", name: "Gaurav", email: "gaurav@shunlink.in", mailboxId: "MBX-GAURAV", color: "green", envKey: "WEBMAIL_GAURAV_HASH" },
  { id: "USR-SUUNIL", name: "Suunil", email: "suunil@shunlink.in", mailboxId: "MBX-SUUNIL", color: "navy", envKey: "WEBMAIL_SUUNIL_HASH" },
  { id: "USR-FOUNDER", name: "Founder", email: "founder@shunlink.in", mailboxId: "MBX-FOUNDER", color: "amber", envKey: "WEBMAIL_FOUNDER_HASH" },
];

const authSchema = [
  `CREATE TABLE IF NOT EXISTS mail_users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS mail_user_mailboxes (user_id TEXT NOT NULL, mailbox_id TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS mail_sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS mail_login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, attempt_key TEXT NOT NULL, succeeded INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS mail_thread_preferences (user_id TEXT NOT NULL, thread_id TEXT NOT NULL, starred INTEGER NOT NULL DEFAULT 0, archived INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS mail_provider_events (id TEXT PRIMARY KEY, provider TEXT NOT NULL, event_type TEXT NOT NULL, provider_message_id TEXT NOT NULL DEFAULT '', payload_created_at TEXT NOT NULL DEFAULT '', processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_mail_user_mailboxes_user_mailbox ON mail_user_mailboxes(user_id, mailbox_id)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_user_mailboxes_mailbox ON mail_user_mailboxes(mailbox_id)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_sessions_user_expires ON mail_sessions(user_id, expires_at)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_login_attempts_key_created ON mail_login_attempts(attempt_key, created_at)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_mail_thread_preferences_user_thread ON mail_thread_preferences(user_id, thread_id)`,
  `CREATE INDEX IF NOT EXISTS idx_mail_provider_events_message ON mail_provider_events(provider, provider_message_id)`,
];

const providerColumns = [
  { table: "mail_threads", name: "provider_reference", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "mail_messages", name: "provider", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "mail_messages", name: "provider_message_id", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "mail_messages", name: "delivery_error", definition: "TEXT NOT NULL DEFAULT ''" },
  { table: "mail_messages", name: "provider_event_at", definition: "TEXT NOT NULL DEFAULT ''" },
] as const;

let providerSchemaReady: Promise<void> | undefined;

export class WebmailError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.status = status; }
}

function database() {
  if (!env.DB) throw new WebmailError("Mail database is unavailable", 503);
  return env.DB;
}

async function ensureProviderSchema() {
  const db = database();
  await db.batch(authSchema.map((statement) => db.prepare(statement)));
  for (const column of providerColumns) {
    const existing = await db.prepare(`PRAGMA table_info(${column.table})`).all<{ name: string }>();
    if (!existing.results.some((item) => item.name === column.name)) {
      await db.prepare(`ALTER TABLE ${column.table} ADD COLUMN ${column.name} ${column.definition}`).run();
    }
  }
  await db.batch([
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_mail_messages_provider_id ON mail_messages(provider, provider_message_id)`),
    db.prepare("PRAGMA optimize"),
  ]);
}

function clean(value: unknown, limit: number) {
  return String(value || "").trim().slice(0, limit);
}

function normalizeEmail(value: unknown) {
  const input = clean(value, 200).toLowerCase();
  return input.includes("@") ? input : `${input}@shunlink.in`;
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2) throw new Error("Invalid password hash");
  return new Uint8Array(hex.match(/.{2}/g)?.map((part) => Number.parseInt(part, 16)) || []);
}

async function sha256(value: string) {
  return bytesToHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}

async function verifyPassword(password: string, encoded: string) {
  const [iterationsText, saltHex, expectedHex] = encoded.split("$");
  const iterations = Number(iterationsText);
  if (!iterations || iterations < 100000 || !saltHex || !expectedHex || password.length > 128) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(saltHex), iterations }, key, expectedHex.length * 4);
  const actual = new Uint8Array(bits);
  const expected = hexToBytes(expectedHex);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) difference |= actual[index] ^ expected[index];
  return difference === 0;
}

function randomToken(bytes = 32) {
  const value = new Uint8Array(bytes);
  crypto.getRandomValues(value);
  return bytesToHex(value);
}

function runtimeValue(key: string) {
  const runtime = env as unknown as Record<string, unknown>;
  return clean(runtime[key], 500);
}

export async function ensureWebmailData() {
  await ensureCoreData();
  const db = database();
  providerSchemaReady ||= ensureProviderSchema().catch((error) => {
    providerSchemaReady = undefined;
    throw error;
  });
  await providerSchemaReady;

  for (const employee of employees) {
    const passwordHash = runtimeValue(employee.envKey);
    await db.batch([
      db.prepare(`INSERT INTO mail_users (id,name,email,password_hash,active) VALUES (?,?,?,?,1) ON CONFLICT(email) DO UPDATE SET name=excluded.name, password_hash=CASE WHEN excluded.password_hash<>'' THEN excluded.password_hash ELSE mail_users.password_hash END, active=1`).bind(employee.id, employee.name, employee.email, passwordHash),
      db.prepare(`INSERT INTO mailboxes (id,name,address,purpose,color,active) VALUES (?,?,?,?,?,1) ON CONFLICT(address) DO UPDATE SET name=excluded.name,purpose=excluded.purpose,color=excluded.color,active=1`).bind(employee.mailboxId, `${employee.name}'s inbox`, employee.email, `Private employee mailbox for ${employee.name}`, employee.color),
      db.prepare(`INSERT INTO mail_user_mailboxes (user_id,mailbox_id) SELECT ?,? WHERE NOT EXISTS (SELECT 1 FROM mail_user_mailboxes WHERE user_id=? AND mailbox_id=?)`).bind(employee.id, employee.mailboxId, employee.id, employee.mailboxId),
    ]);
    const threadCount = await db.prepare(`SELECT COUNT(*) AS count FROM mail_threads WHERE mailbox_id=?`).bind(employee.mailboxId).first<{ count: number }>();
    if ((threadCount?.count ?? 0) === 0) {
      const threadId = `WELCOME-${employee.id}`;
      const senderName = employee.id === "USR-FOUNDER" ? "SHUN LINK System" : "Founder";
      const senderEmail = employee.id === "USR-FOUNDER" ? "admin@shunlink.in" : "founder@shunlink.in";
      await db.batch([
        db.prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`).bind(threadId, employee.mailboxId, "Welcome to SHUN LINK Webmail", senderName, senderEmail, "SHUN LINK", "Your private employee mailbox is ready.", "Open", "Normal", employee.name, "", ""),
        db.prepare(`INSERT INTO mail_messages (thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(threadId, "inbound", senderName, senderEmail, employee.email, `Hello ${employee.name},\n\nYour private SHUN LINK employee mailbox is ready. Messages sent between SHUN LINK employees are delivered instantly and remain visible only inside the sender and recipient accounts.\n\nExternal delivery will activate when the company mail relay is connected.`, "Delivered internally", "System"),
      ]);
    }
  }
  await db.prepare("DELETE FROM mail_sessions WHERE expires_at<=?").bind(new Date().toISOString()).run();
  await db.prepare("DELETE FROM mail_login_attempts WHERE created_at<datetime('now','-1 day')").run();
}

export async function authenticateWebmail(identifier: unknown, passwordValue: unknown, clientKey: string) {
  await ensureWebmailData();
  const db = database();
  const email = normalizeEmail(identifier);
  const password = String(passwordValue || "");
  const attemptKey = `${email}|${clean(clientKey, 100)}`;
  const failures = await db.prepare(`SELECT COUNT(*) AS count FROM mail_login_attempts WHERE attempt_key=? AND succeeded=0 AND created_at>=datetime('now','-15 minutes')`).bind(attemptKey).first<{ count: number }>();
  if ((failures?.count ?? 0) >= 8) throw new WebmailError("Too many login attempts. Please wait 15 minutes and try again.", 429);
  const user = await db.prepare(`SELECT id,name,email,password_hash FROM mail_users WHERE email=? AND active=1`).bind(email).first<{ id: string; name: string; email: string; password_hash: string }>();
  const verified = Boolean(user?.password_hash) && await verifyPassword(password, user?.password_hash || "");
  await db.prepare(`INSERT INTO mail_login_attempts(attempt_key,succeeded) VALUES (?,?)`).bind(attemptKey, verified ? 1 : 0).run();
  if (!verified || !user) throw new WebmailError(user && !user.password_hash ? "This mailbox is awaiting password provisioning." : "Incorrect login ID or password.", 401);
  const token = randomToken();
  const tokenHash = await sha256(token);
  const sessionId = `SESS-${randomToken(12)}`;
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  await db.prepare(`INSERT INTO mail_sessions(id,user_id,token_hash,expires_at) VALUES (?,?,?,?)`).bind(sessionId, user.id, tokenHash, expiresAt).run();
  return { token, expiresAt, user: { id: user.id, name: user.name, email: user.email } };
}

export async function webmailUserFromToken(token: string) {
  if (!token) return null;
  await ensureWebmailData();
  const tokenHash = await sha256(token);
  return database().prepare(`SELECT u.id,u.name,u.email,s.id AS session_id FROM mail_sessions s JOIN mail_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.active=1`).bind(tokenHash, new Date().toISOString()).first<{ id: string; name: string; email: string; session_id: string }>();
}

export async function signOutWebmail(token: string) {
  if (!token) return;
  await database().prepare(`DELETE FROM mail_sessions WHERE token_hash=?`).bind(await sha256(token)).run();
}

export async function getWebmailState(userId: string) {
  await ensureWebmailData();
  const db = database();
  const [mailbox, threads, messages, team] = await Promise.all([
    db.prepare(`SELECT b.* FROM mailboxes b JOIN mail_user_mailboxes um ON um.mailbox_id=b.id WHERE um.user_id=? AND b.active=1 LIMIT 1`).bind(userId).first(),
    db.prepare(`SELECT t.*,COALESCE(p.starred,0) AS starred,COALESCE(p.archived,0) AS archived,(SELECT direction FROM mail_messages m WHERE m.thread_id=t.id ORDER BY m.created_at DESC,m.id DESC LIMIT 1) AS last_direction FROM mail_threads t JOIN mail_user_mailboxes um ON um.mailbox_id=t.mailbox_id LEFT JOIN mail_thread_preferences p ON p.thread_id=t.id AND p.user_id=um.user_id WHERE um.user_id=? ORDER BY t.last_message_at DESC`).bind(userId).all(),
    db.prepare(`SELECT m.* FROM mail_messages m JOIN mail_threads t ON t.id=m.thread_id JOIN mail_user_mailboxes um ON um.mailbox_id=t.mailbox_id WHERE um.user_id=? ORDER BY m.created_at,m.id`).bind(userId).all(),
    db.prepare(`SELECT id,name,email FROM mail_users WHERE active=1 ORDER BY name`).all(),
  ]);
  return { mailbox, threads: threads.results, messages: messages.results, team: team.results, externalDeliveryConfigured: externalMailConfigured() };
}

async function ownedThread(userId: string, threadId: string) {
  return database().prepare(`SELECT t.*,b.address AS mailbox_address,b.name AS mailbox_name FROM mail_threads t JOIN mailboxes b ON b.id=t.mailbox_id JOIN mail_user_mailboxes um ON um.mailbox_id=t.mailbox_id WHERE um.user_id=? AND t.id=?`).bind(userId, threadId).first<Record<string, unknown>>();
}

async function latestMessageId(threadId: string) {
  const row = await database().prepare(`SELECT id FROM mail_messages WHERE thread_id=? ORDER BY id DESC LIMIT 1`).bind(threadId).first<{ id: number }>();
  if (!row?.id) throw new WebmailError("Saved email could not be prepared for delivery", 500);
  return row.id;
}

async function deliverExternalMessage(input: {
  messageId: number;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  body: string;
  inReplyTo?: string;
}) {
  if (!externalMailConfigured()) return "Queued";
  const db = database();
  try {
    const providerMessageId = await sendResendEmail({
      messageId: input.messageId,
      fromName: input.fromName,
      fromEmail: input.fromEmail,
      toEmail: input.toEmail,
      subject: input.subject,
      text: input.body,
      inReplyTo: input.inReplyTo,
    });
    await db.prepare(`UPDATE mail_messages SET provider='resend',provider_message_id=?,delivery_status='Sent',delivery_error='',provider_event_at=CURRENT_TIMESTAMP WHERE id=?`).bind(providerMessageId, input.messageId).run();
    return "Sent";
  } catch (error) {
    const message = clean(error instanceof Error ? error.message : "External delivery failed", 500);
    await db.prepare(`UPDATE mail_messages SET provider='resend',delivery_status='Failed',delivery_error=?,provider_event_at=CURRENT_TIMESTAMP WHERE id=?`).bind(message, input.messageId).run();
    throw new WebmailError(`Message saved, but external delivery failed: ${message}`, error instanceof EmailProviderError ? 502 : 500);
  }
}

export async function composeWebmail(userId: string, input: Record<string, unknown>) {
  await ensureWebmailData();
  const db = database();
  const recipientEmail = normalizeEmail(input.toEmail);
  const subject = clean(input.subject, 200);
  const body = clean(input.body, 12000);
  if (!isEmail(recipientEmail) || !subject || !body) throw new WebmailError("Valid recipient, subject and message are required");
  const sender = await db.prepare(`SELECT u.name,u.email,b.id AS mailbox_id FROM mail_users u JOIN mail_user_mailboxes um ON um.user_id=u.id JOIN mailboxes b ON b.id=um.mailbox_id WHERE u.id=? LIMIT 1`).bind(userId).first<{ name: string; email: string; mailbox_id: string }>();
  if (!sender) throw new WebmailError("Sender mailbox is unavailable", 403);
  const recipient = await db.prepare(`SELECT u.id,u.name,u.email,b.id AS mailbox_id FROM mail_users u JOIN mail_user_mailboxes um ON um.user_id=u.id JOIN mailboxes b ON b.id=um.mailbox_id WHERE u.email=? AND u.active=1 LIMIT 1`).bind(recipientEmail).first<{ id: string; name: string; email: string; mailbox_id: string }>();
  const conversationId = `CONV-${randomToken(8)}`;
  const senderThreadId = `WEB-${randomToken(9)}`;
  const preview = body.replace(/\s+/g, " ").slice(0, 220);
  const contactName = clean(input.contactName, 120) || recipient?.name || recipientEmail.split("@")[0];
  const statements = [
    db.prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0)`).bind(senderThreadId, sender.mailbox_id, subject, contactName, recipientEmail, clean(input.company, 160), preview, "Pending", "Normal", sender.name, recipient ? "Internal" : clean(input.linkedType, 40), recipient ? conversationId : clean(input.linkedId, 120)),
    db.prepare(`INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(senderThreadId, "outbound", sender.name, sender.email, recipientEmail, body, recipient ? "Delivered internally" : "Queued", sender.name),
  ];
  if (recipient) {
    const recipientThreadId = `WEB-${randomToken(9)}`;
    statements.push(
      db.prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`).bind(recipientThreadId, recipient.mailbox_id, subject, sender.name, sender.email, "SHUN LINK", preview, "Open", "Normal", recipient.name, "Internal", conversationId),
      db.prepare(`INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recipientThreadId, "inbound", sender.name, sender.email, recipient.email, body, "Delivered internally", sender.name),
    );
  }
  await db.batch(statements);
  if (recipient) return { threadId: senderThreadId, deliveryStatus: "Delivered internally" };
  const deliveryStatus = await deliverExternalMessage({
    messageId: await latestMessageId(senderThreadId),
    fromName: sender.name,
    fromEmail: sender.email,
    toEmail: recipientEmail,
    subject,
    body,
  });
  return { threadId: senderThreadId, deliveryStatus };
}

export async function replyWebmail(userId: string, input: Record<string, unknown>) {
  await ensureWebmailData();
  const db = database();
  const threadId = clean(input.threadId, 100);
  const body = clean(input.body, 12000);
  const thread = await ownedThread(userId, threadId);
  if (!thread || !body) throw new WebmailError("Conversation and message are required", thread ? 400 : 404);
  const user = await db.prepare(`SELECT name,email FROM mail_users WHERE id=?`).bind(userId).first<{ name: string; email: string }>();
  if (!user) throw new WebmailError("Employee account not found", 403);
  const recipientEmail = String(thread.contact_email);
  const recipient = await db.prepare(`SELECT u.id,u.name,u.email,b.id AS mailbox_id FROM mail_users u JOIN mail_user_mailboxes um ON um.user_id=u.id JOIN mailboxes b ON b.id=um.mailbox_id WHERE u.email=? AND u.active=1 LIMIT 1`).bind(recipientEmail).first<{ id: string; name: string; email: string; mailbox_id: string }>();
  const preview = body.replace(/\s+/g, " ").slice(0, 220);
  const statements = [
    db.prepare(`INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(threadId, "outbound", user.name, user.email, recipientEmail, body, recipient ? "Delivered internally" : "Queued", user.name),
    db.prepare(`UPDATE mail_threads SET preview=?,last_message_at=CURRENT_TIMESTAMP,unread_count=0,status='Pending' WHERE id=?`).bind(preview, threadId),
  ];
  if (recipient) {
    let recipientThread = await db.prepare(`SELECT t.id FROM mail_threads t WHERE t.mailbox_id=? AND t.linked_type='Internal' AND t.linked_id=? LIMIT 1`).bind(recipient.mailbox_id, String(thread.linked_id || "")).first<{ id: string }>();
    if (!recipientThread) {
      recipientThread = { id: `WEB-${randomToken(9)}` };
      statements.push(db.prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0)`).bind(recipientThread.id, recipient.mailbox_id, String(thread.subject), user.name, user.email, "SHUN LINK", preview, "Open", "Normal", recipient.name, "Internal", String(thread.linked_id || `CONV-${randomToken(8)}`)));
    }
    statements.push(
      db.prepare(`INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,created_by) VALUES (?,?,?,?,?,?,?,?)`).bind(recipientThread.id, "inbound", user.name, user.email, recipient.email, body, "Delivered internally", user.name),
      db.prepare(`UPDATE mail_threads SET preview=?,last_message_at=CURRENT_TIMESTAMP,unread_count=unread_count+1,status='Open' WHERE id=?`).bind(preview, recipientThread.id),
    );
  }
  await db.batch(statements);
  if (recipient) return { deliveryStatus: "Delivered internally" };
  const deliveryStatus = await deliverExternalMessage({
    messageId: await latestMessageId(threadId),
    fromName: user.name,
    fromEmail: user.email,
    toEmail: recipientEmail,
    subject: normalizeReplySubject(String(thread.subject)),
    body,
    inReplyTo: String(thread.provider_reference || "") || undefined,
  });
  return { deliveryStatus };
}

export async function updateWebmailThread(userId: string, input: Record<string, unknown>) {
  await ensureWebmailData();
  const db = database();
  const threadId = clean(input.threadId, 100);
  if (!await ownedThread(userId, threadId)) throw new WebmailError("Conversation not found", 404);
  if (input.markRead) await db.prepare(`UPDATE mail_threads SET unread_count=0 WHERE id=?`).bind(threadId).run();
  const starred = input.starred ? 1 : 0;
  const archived = input.archived ? 1 : 0;
  if (input.starred !== undefined || input.archived !== undefined) {
    const current = await db.prepare(`SELECT starred,archived FROM mail_thread_preferences WHERE user_id=? AND thread_id=?`).bind(userId, threadId).first<{ starred: number; archived: number }>();
    await db.prepare(`INSERT INTO mail_thread_preferences(user_id,thread_id,starred,archived) VALUES (?,?,?,?) ON CONFLICT(user_id,thread_id) DO UPDATE SET starred=excluded.starred,archived=excluded.archived`).bind(userId, threadId, input.starred === undefined ? current?.starred || 0 : starred, input.archived === undefined ? current?.archived || 0 : archived).run();
  }
  return { updated: true };
}

function headerValue(headers: Record<string, string> | null, name: string) {
  if (!headers) return "";
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase());
  return String(entry?.[1] || "").trim();
}

async function importResendReceivedEmail(email: Awaited<ReturnType<typeof retrieveResendEmail>>) {
  const db = database();
  const sender = parseMailboxAddress(email.from);
  const recipientAddresses = [...new Set([...(email.received_for || []), ...(email.to || [])].map((value) => parseMailboxAddress(value).email))];
  const attachmentNames = email.attachments.map((attachment) => attachment.filename).filter(Boolean);
  const content = readableEmailBody(email.text, email.html) || "(This email has no plain-text body.)";
  const body = clean(attachmentNames.length ? `${content}\n\nAttachments: ${attachmentNames.join(", ")}` : content, 12000);
  const preview = body.replace(/\s+/g, " ").slice(0, 220);
  const inReplyTo = headerValue(email.headers, "in-reply-to");
  let delivered = 0;

  for (const recipientAddress of recipientAddresses) {
    const recipient = await db.prepare(`SELECT u.id,u.name,u.email,b.id AS mailbox_id FROM mail_users u JOIN mail_user_mailboxes um ON um.user_id=u.id JOIN mailboxes b ON b.id=um.mailbox_id WHERE lower(u.email)=? AND u.active=1 LIMIT 1`).bind(recipientAddress).first<{ id: string; name: string; email: string; mailbox_id: string }>();
    if (!recipient) continue;
    const duplicate = await db.prepare(`SELECT m.id FROM mail_messages m JOIN mail_threads t ON t.id=m.thread_id WHERE t.mailbox_id=? AND m.provider='resend' AND m.provider_message_id=? LIMIT 1`).bind(recipient.mailbox_id, email.id).first<{ id: number }>();
    if (duplicate) continue;

    let thread = inReplyTo ? await db.prepare(`SELECT id FROM mail_threads WHERE mailbox_id=? AND provider_reference=? LIMIT 1`).bind(recipient.mailbox_id, inReplyTo).first<{ id: string }>() : null;
    if (!thread) {
      thread = { id: `WEB-${randomToken(9)}` };
      await db.prepare(`INSERT INTO mail_threads (id,mailbox_id,subject,contact_name,contact_email,company,preview,status,priority,assigned_to,linked_type,linked_id,unread_count,provider_reference,last_message_at,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
        thread.id, recipient.mailbox_id, clean(email.subject || "(No subject)", 200), clean(sender.name, 120), sender.email, "", preview,
        "Open", "Normal", recipient.name, "External", email.id, 1, clean(email.message_id, 500), email.created_at, email.created_at,
      ).run();
    } else {
      await db.prepare(`UPDATE mail_threads SET preview=?,last_message_at=?,unread_count=unread_count+1,status='Open',provider_reference=? WHERE id=?`).bind(preview, email.created_at, clean(email.message_id, 500), thread.id).run();
    }
    await db.prepare(`INSERT INTO mail_messages(thread_id,direction,sender_name,from_email,to_email,body,delivery_status,provider,provider_message_id,delivery_error,provider_event_at,created_by,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      thread.id, "inbound", clean(sender.name, 120), sender.email, recipient.email, body, "Received", "resend", email.id, "", email.created_at, "Resend", email.created_at,
    ).run();
    delivered += 1;
  }
  return delivered;
}

function webhookTag(data: Record<string, unknown>, name: string) {
  const tags = data.tags;
  if (Array.isArray(tags)) {
    const match = tags.find((tag) => tag && typeof tag === "object" && String((tag as Record<string, unknown>).name) === name) as Record<string, unknown> | undefined;
    return String(match?.value || "");
  }
  return tags && typeof tags === "object" ? String((tags as Record<string, unknown>)[name] || "") : "";
}

export async function processResendWebhook(eventId: string, event: ResendWebhookEvent) {
  await ensureWebmailData();
  const db = database();
  const prior = await db.prepare(`SELECT id FROM mail_provider_events WHERE id=?`).bind(eventId).first<{ id: string }>();
  if (prior) return { duplicate: true, eventType: event.type };

  const data = event.data as unknown as Record<string, unknown>;
  const providerMessageId = clean(data.email_id, 200);
  let imported = 0;
  if (event.type === "email.received") {
    imported = await importResendReceivedEmail(await retrieveResendEmail(String(event.data.email_id)));
  } else if (event.type.startsWith("email.") && providerMessageId) {
    const status = mapResendDeliveryStatus(event.type);
    const deliveryError = clean(resendDeliveryError(event), 500);
    const taggedMessageId = Number(webhookTag(data, "message_id"));
    if (Number.isInteger(taggedMessageId) && taggedMessageId > 0) {
      await db.prepare(`UPDATE mail_messages SET provider='resend',provider_message_id=?,delivery_status=?,delivery_error=?,provider_event_at=? WHERE id=?`).bind(providerMessageId, status, deliveryError, event.created_at, taggedMessageId).run();
    } else {
      await db.prepare(`UPDATE mail_messages SET delivery_status=?,delivery_error=?,provider_event_at=? WHERE provider='resend' AND provider_message_id=?`).bind(status, deliveryError, event.created_at, providerMessageId).run();
    }
    const providerReference = clean(data.message_id, 500);
    if (providerReference) {
      await db.prepare(`UPDATE mail_threads SET provider_reference=? WHERE id IN (SELECT thread_id FROM mail_messages WHERE provider='resend' AND provider_message_id=?)`).bind(providerReference, providerMessageId).run();
    }
  }

  await db.prepare(`INSERT OR IGNORE INTO mail_provider_events(id,provider,event_type,provider_message_id,payload_created_at) VALUES (?,'resend',?,?,?)`).bind(eventId, event.type, providerMessageId, event.created_at).run();
  return { duplicate: false, eventType: event.type, imported };
}
