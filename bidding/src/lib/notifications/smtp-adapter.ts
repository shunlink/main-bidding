import nodemailer from "nodemailer";
import { Resend } from "resend";

import type {
  DeliveryResult,
  NotificationAdapter,
  OtpDeliveryInput,
} from "@/lib/notifications/types";
import { getNotificationEnv } from "@/lib/env";

function otpEmailBody(input: OtpDeliveryInput): { subject: string; text: string } {
  const subject = "Your ShunLink Bidding verification code";
  const text = `Your verification code is ${input.otp}. It expires in 10 minutes. If you did not request this, ignore this message.`;
  return { subject, text };
}

function resendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
}

async function sendViaResend(input: OtpDeliveryInput): Promise<DeliveryResult> {
  const client = resendClient();
  const env = getNotificationEnv();
  const from = env.SMTP_FROM ?? process.env.RESEND_FROM?.trim();
  if (!client || !from) {
    return { ok: false, reason: "resend_not_configured" };
  }
  const { subject, text } = otpEmailBody(input);
  const { error } = await client.emails.send({
    from,
    to: input.destination,
    subject,
    text,
    tags: [{ name: "source", value: "shunlink_bidding_otp" }],
  });
  if (error) {
    return { ok: false, reason: "resend_delivery_failed" };
  }
  return { ok: true };
}

async function sendViaSmtp(input: OtpDeliveryInput): Promise<DeliveryResult> {
  const env = getNotificationEnv();
  if (!env.SMTP_HOST || !env.SMTP_FROM) {
    return { ok: false, reason: "smtp_not_configured" };
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_SECURE === "true",
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });

  const { subject, text } = otpEmailBody(input);
  try {
    await transport.sendMail({
      from: env.SMTP_FROM,
      to: input.destination,
      subject,
      text,
    });
    return { ok: true };
  } catch {
    return { ok: false, reason: "smtp_delivery_failed" };
  }
}

/**
 * Email OTP delivery via Resend (preferred when RESEND_API_KEY is set) or SMTP.
 */
export class SmtpNotificationAdapter implements NotificationAdapter {
  async sendOtp(input: OtpDeliveryInput): Promise<DeliveryResult> {
    if (input.channel !== "EMAIL") {
      return { ok: false, reason: "smtp_email_only" };
    }

    if (process.env.RESEND_API_KEY?.trim()) {
      const resendResult = await sendViaResend(input);
      if (resendResult.ok) {
        return resendResult;
      }
    }

    return sendViaSmtp(input);
  }
}
