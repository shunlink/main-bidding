import { env } from "./cloudflare-env";
import { Resend, type GetReceivingEmailResponseSuccess, type WebhookEventPayload } from "resend";

export class EmailProviderError extends Error {}

function runtimeValue(key: string) {
  const runtime = env as unknown as Record<string, unknown>;
  return String(runtime[key] || "").trim();
}

function apiKey() {
  return runtimeValue("RESEND_API_KEY");
}

function webhookSecret() {
  return runtimeValue("RESEND_WEBHOOK_SECRET");
}

function client() {
  const key = apiKey();
  if (!key) throw new EmailProviderError("External email is awaiting Resend activation");
  return new Resend(key);
}

export function externalMailConfigured() {
  return Boolean(apiKey());
}

export function resendWebhookConfigured() {
  return Boolean(webhookSecret());
}

export async function sendResendEmail(input: {
  messageId: number;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  subject: string;
  text: string;
  inReplyTo?: string;
}) {
  const headers = input.inReplyTo ? { "In-Reply-To": input.inReplyTo, References: input.inReplyTo } : undefined;
  const { data, error } = await client().emails.send({
    from: `${input.fromName.replace(/[<>]/g, "")} <${input.fromEmail}>`,
    to: input.toEmail,
    replyTo: input.fromEmail,
    subject: input.subject,
    text: input.text,
    headers,
    tags: [
      { name: "source", value: "shunlink_webmail" },
      { name: "message_id", value: String(input.messageId) },
    ],
  }, { idempotencyKey: `shunlink-webmail-${input.messageId}` });
  if (error || !data?.id) throw new EmailProviderError(error?.message || "Resend did not accept the email");
  return data.id;
}

export function verifyResendWebhook(payload: string, headers: Headers) {
  const secret = webhookSecret();
  if (!secret) throw new EmailProviderError("Resend webhook is not configured");
  const id = headers.get("svix-id") || "";
  const timestamp = headers.get("svix-timestamp") || "";
  const signature = headers.get("svix-signature") || "";
  if (!id || !timestamp || !signature) throw new EmailProviderError("Missing Resend webhook signature");
  // Webhook authentication depends on the signing secret, not the sending key.
  // The SDK requires a non-empty constructor key even though verify() makes no API call.
  const event = new Resend(apiKey() || "re_webhook_verification_only").webhooks.verify({ payload, headers: { id, timestamp, signature }, webhookSecret: secret });
  return { id, event };
}

export async function retrieveResendEmail(emailId: string): Promise<GetReceivingEmailResponseSuccess> {
  const { data, error } = await client().emails.receiving.get(emailId, { html_format: "cid" });
  if (error || !data) throw new EmailProviderError(error?.message || "Could not retrieve the received email");
  return data;
}

export type ResendWebhookEvent = WebhookEventPayload;
