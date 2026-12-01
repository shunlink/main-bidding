import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { SmtpNotificationAdapter } from "../../src/lib/notifications/smtp-adapter";

describe("email OTP adapter", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("fails safely when email delivery is not configured", async () => {
    process.env.NODE_ENV = "production";
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_FROM;

    const adapter = new SmtpNotificationAdapter();
    const result = await adapter.sendOtp({
      channel: "EMAIL",
      destination: "user@example.com",
      purpose: "PASSWORD_RESET",
      otp: "654321",
    });

    assert.equal(result.ok, false);
  });

  it("rejects non-email channels", async () => {
    const adapter = new SmtpNotificationAdapter();
    const result = await adapter.sendOtp({
      channel: "MOBILE",
      destination: "9999999999",
      purpose: "MOBILE_VERIFY",
      otp: "111111",
    });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "smtp_email_only");
  });
});
