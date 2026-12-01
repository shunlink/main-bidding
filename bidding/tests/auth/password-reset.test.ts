import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaClient } from "@prisma/client";

import { hashPassword } from "../../src/lib/auth/password";
import {
  completePasswordReset,
  verifyPasswordResetOtp,
} from "../../src/lib/auth/password-reset";
import { hashSecret } from "../../src/lib/otp/crypto";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

describeWithDb("password reset security", () => {
  const prisma = new PrismaClient();

  before(async () => {
    process.env.BIDDING_DEV_OTP_ADAPTER = "true";
    await prisma.$connect();
  });

  after(async () => {
    await prisma.$disconnect();
  });

  it("invalidates sessions after reset", async () => {
    const suffix = Date.now();
    const email = `reset-${suffix}@example.com`;
    const user = await prisma.user.create({
      data: {
        email,
        phone: `9${String(suffix).slice(-9)}`,
        name: "Reset User",
        passwordHash: await hashPassword("OldPassword1"),
      },
    });
    await prisma.session.create({
      data: {
        userId: user.id,
        sessionToken: `token-${suffix}`,
        expires: new Date(Date.now() + 3600_000),
      },
    });

    const challenge = await prisma.verificationChallenge.create({
      data: {
        userId: user.id,
        purpose: "PASSWORD_RESET",
        channel: "EMAIL",
        destinationNormalized: email,
        otpHash: hashSecret("654321"),
        expiresAt: new Date(Date.now() + 600_000),
      },
    });

    const { resetToken } = await verifyPasswordResetOtp({
      identifier: email,
      challengeId: challenge.id,
      otp: "654321",
    });

    await completePasswordReset({
      resetToken,
      password: "NewPassword1",
      passwordConfirm: "NewPassword1",
    });

    const sessions = await prisma.session.count({ where: { userId: user.id } });
    assert.equal(sessions, 0);

    await prisma.user.delete({ where: { id: user.id } });
  });
});
