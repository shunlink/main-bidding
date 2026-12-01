import type {
  DeliveryResult,
  NotificationAdapter,
  OtpDeliveryInput,
} from "@/lib/notifications/types";
import { getNotificationEnv } from "@/lib/env";

export class TwilioSmsNotificationAdapter implements NotificationAdapter {
  async sendOtp(input: OtpDeliveryInput): Promise<DeliveryResult> {
    if (input.channel !== "MOBILE") {
      return { ok: false, reason: "twilio_mobile_only" };
    }

    const env = getNotificationEnv();
    if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_FROM) {
      return { ok: false, reason: "twilio_not_configured" };
    }

    const body = encodeURIComponent(
      `ShunLink Bidding code: ${input.otp}. Valid 10 minutes.`,
    );
    const to = encodeURIComponent(`+91${input.destination}`);
    const url = `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`;

    const auth = Buffer.from(
      `${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`,
    ).toString("base64");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `To=${to}&From=${encodeURIComponent(env.TWILIO_FROM)}&Body=${body}`,
    });

    if (!response.ok) {
      return { ok: false, reason: "twilio_send_failed" };
    }
    return { ok: true as const };
  }
}
