import type {
  DeliveryResult,
  NotificationAdapter,
  OtpDeliveryInput,
} from "@/lib/notifications/types";

/**
 * Local-only OTP sink. Requires explicit env flag and never runs in production.
 * OTP is written to stderr without structured logging fields — not returned to clients.
 */
export class DevConsoleNotificationAdapter implements NotificationAdapter {
  async sendOtp(input: OtpDeliveryInput): Promise<DeliveryResult> {
    if (process.env.NODE_ENV === "production") {
      return { ok: false as const, reason: "dev_adapter_blocked_in_production" };
    }
    if (process.env.BIDDING_DEV_OTP_ADAPTER !== "true") {
      return { ok: false as const, reason: "dev_adapter_disabled" };
    }
    const label =
      input.channel === "EMAIL"
        ? `email:${input.destination}`
        : `mobile:${input.destination}`;
    console.error(
      `[bidding-dev-otp] ${input.purpose} → ${label} code sent (OTP not logged; never enable in production)`,
    );
    return { ok: true as const };
  }
}
