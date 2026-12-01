import { readFile } from "node:fs/promises";

// Sends one specifically approved test only with --send-approved.
// Re-running finds the existing test instead of sending another message.
const origin = "https://mail.shunlink.in";
const sender = "founder@shunlink.in";
const recipient = "sunilzinka@gmail.com";
const subject = "SHUN LINK webmail delivery test - 7 September 2026";
const credentials = await readFile("/run/shunlink-mail-credentials", "utf8");
const lines = credentials.split(/\r?\n/);
const index = lines.indexOf(`Login ID: ${sender}`);
if (index < 0 || !lines[index + 1]?.startsWith("Password: ")) throw new Error("Founder credentials unavailable");
const password = lines[index + 1].slice("Password: ".length);
let cookie;

async function request(payload) {
  const response = await fetch(`${origin}/api/webmail`, {
    method: payload ? "POST" : "GET",
    headers: { Origin: origin, ...(payload ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`Webmail request failed (${response.status}): ${data.error || "unknown error"}`);
  return { response, data };
}

try {
  const login = await request({ action: "login", loginId: sender, password });
  cookie = login.response.headers.get("set-cookie")?.split(";")[0];
  if (!cookie?.startsWith("__Host-shunlink_mail_session=")) throw new Error("Secure session cookie missing");
  let state = (await request()).data;
  let thread = state.threads.find((item) => item.subject === subject && item.contact_email === recipient);
  if (!thread && process.argv.includes("--send-approved")) {
    const result = await request({
      action: "compose", toEmail: recipient, contactName: "Suunil", subject,
      body: "Hello Suunil,\n\nThis is the authorised delivery test for SHUN LINK employee webmail. Please reply to this email with 'Received' so we can verify incoming mail too.\n\nPlease also confirm whether this message arrived in your Inbox or Spam folder.\n\nRegards,\nSHUN LINK\nConnecting freight, delivering value",
    });
    console.log(JSON.stringify({ check: "approved_test_submission", ...result.data.result }));
    state = (await request()).data;
    thread = state.threads.find((item) => item.id === result.data.result.threadId);
  }
  if (!thread) throw new Error("Approved test has not been sent; no email was sent by this status check");
  for (const message of state.messages.filter((item) => item.thread_id === thread.id)) {
    console.log(JSON.stringify({ check: "external_mail_test", threadId: thread.id, messageId: message.id, direction: message.direction, from: message.from_email, to: message.to_email, status: message.delivery_status, providerId: message.provider_message_id, providerEventAt: message.provider_event_at, error: message.delivery_error || undefined }));
  }
} finally {
  if (cookie) await request({ action: "logout" });
}
