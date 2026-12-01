const DELIVERY_STATUS = {
  "email.scheduled": "Scheduled",
  "email.sent": "Sent",
  "email.delivered": "Delivered",
  "email.delivery_delayed": "Delayed",
  "email.opened": "Opened",
  "email.clicked": "Clicked",
  "email.complained": "Complaint",
  "email.bounced": "Bounced",
  "email.failed": "Failed",
  "email.suppressed": "Suppressed",
};

export function mapResendDeliveryStatus(eventType) {
  return DELIVERY_STATUS[eventType] || "Sent";
}

export function resendDeliveryError(event) {
  if (event?.type === "email.bounced") return String(event.data?.bounce?.message || "Recipient server rejected the email");
  if (event?.type === "email.failed") return String(event.data?.failed?.reason || "Resend could not send the email");
  if (event?.type === "email.suppressed") return String(event.data?.suppressed?.message || "Recipient is on the suppression list");
  if (event?.type === "email.complained") return "Recipient marked this message as spam";
  return "";
}

export function parseMailboxAddress(value) {
  const input = String(value || "").trim();
  const match = input.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  const email = String(match ? match[2] : input).trim().toLowerCase();
  const name = String(match?.[1] || email.split("@")[0] || "External sender").trim();
  return { name, email };
}

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
}

export function readableEmailBody(text, html) {
  const plain = String(text || "").trim();
  if (plain) return plain;
  return decodeEntities(String(html || "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeReplySubject(subject) {
  const value = String(subject || "").trim();
  return /^re:/i.test(value) ? value : `Re: ${value}`;
}
