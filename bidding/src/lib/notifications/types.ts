import type { VerificationChannel, VerificationPurpose } from "@prisma/client";

export type OtpDeliveryInput = {
  channel: VerificationChannel;
  destination: string;
  purpose: VerificationPurpose;
  otp: string;
};

export type DeliveryResult = { ok: true } | { ok: false; reason: string };

export interface NotificationAdapter {
  sendOtp(input: OtpDeliveryInput): Promise<DeliveryResult>;
}
