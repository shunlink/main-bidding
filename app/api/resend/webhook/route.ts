export const runtime = "nodejs";

import { ensureBindings } from "../../../../db/ensure-bindings";
import { processResendWebhook } from "../../../../db/webmail";
import { resendWebhookConfigured, verifyResendWebhook } from "../../../../db/resend-provider";

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  await ensureBindings();
  if (!resendWebhookConfigured()) return json({ error: "Webhook not configured" }, 503);
  const declaredSize = Number(request.headers.get("content-length") || 0);
  if (declaredSize > 1_000_000) return json({ error: "Webhook payload too large" }, 413);
  const payload = await request.text();
  if (payload.length > 1_000_000) return json({ error: "Webhook payload too large" }, 413);

  let verified: ReturnType<typeof verifyResendWebhook>;
  try {
    verified = verifyResendWebhook(payload, request.headers);
  } catch (error) {
    console.warn("Resend webhook signature rejected", error instanceof Error ? error.message : "Unknown verification error");
    return json({ error: "Invalid webhook signature" }, 400);
  }

  try {
    return json({ ok: true, result: await processResendWebhook(verified.id, verified.event) });
  } catch (error) {
    console.error("Resend webhook processing failed", error instanceof Error ? error.message : error);
    return json({ error: "Webhook processing failed" }, 502);
  }
}

export async function GET() {
  return json({ error: "Method not allowed" }, 405);
}
