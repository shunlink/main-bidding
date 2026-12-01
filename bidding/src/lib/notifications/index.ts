import type { VerificationChannel } from "@prisma/client";

import { DevConsoleNotificationAdapter } from "@/lib/notifications/dev-console-adapter";
import { SmtpNotificationAdapter } from "@/lib/notifications/smtp-adapter";
import { TwilioSmsNotificationAdapter } from "@/lib/notifications/sms-twilio-adapter";
import type { OtpDeliveryInput, DeliveryResult } from "@/lib/notifications/types";

const smtp = new SmtpNotificationAdapter();
const twilio = new TwilioSmsNotificationAdapter();
const devConsole = new DevConsoleNotificationAdapter();

export async function deliverOtp(input: OtpDeliveryInput): Promise<DeliveryResult> {
  const primary =
    input.channel === "EMAIL"
      ? await smtp.sendOtp(input)
      : await twilio.sendOtp(input);

  if (primary.ok) {
    return primary;
  }

  if (process.env.NODE_ENV !== "production") {
    const fallback = await devConsole.sendOtp(input);
    if (fallback.ok) {
      return fallback;
    }
  }

  return primary;
}

export function isChannelConfigured(channel: VerificationChannel): boolean {
  if (channel === "EMAIL") {
    return Boolean(
      (process.env.RESEND_API_KEY && (process.env.SMTP_FROM || process.env.RESEND_FROM)) ||
        (process.env.SMTP_HOST && process.env.SMTP_FROM),
    );
  }
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM,
  );
}
