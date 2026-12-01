import type { VerificationChannel, VerificationPurpose } from "@prisma/client";

import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  generateNumericOtp,
  hashSecret,
  verifySecret,
} from "@/lib/otp/crypto";
import { deliverOtp } from "@/lib/notifications";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export type CreateChallengeInput = {
  userId: string;
  purpose: VerificationPurpose;
  channel: VerificationChannel;
  destinationNormalized: string;
};

export async function createVerificationChallenge(
  input: CreateChallengeInput,
): Promise<{ challengeId: string }> {
  const rateKey = `otp:create:${input.userId}:${input.purpose}:${input.channel}`;
  const limited = checkRateLimit(rateKey, 5, 15 * 60 * 1000);
  if (!limited.allowed) {
    throw new AppError("Too many verification requests. Try again later.", {
      statusCode: 429,
      code: "RATE_LIMITED",
      expose: true,
    });
  }

  const active = await prisma.verificationChallenge.findFirst({
    where: {
      userId: input.userId,
      purpose: input.purpose,
      channel: input.channel,
      consumedAt: null,
      supersededAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (active) {
    const sinceLast = Date.now() - active.createdAt.getTime();
    if (sinceLast < RESEND_COOLDOWN_MS) {
      throw new AppError("Please wait before requesting another code.", {
        statusCode: 429,
        code: "RESEND_COOLDOWN",
        expose: true,
      });
    }
    await prisma.verificationChallenge.update({
      where: { id: active.id },
      data: { supersededAt: new Date() },
    });
  }

  const otp = generateNumericOtp();
  const challenge = await prisma.verificationChallenge.create({
    data: {
      userId: input.userId,
      purpose: input.purpose,
      channel: input.channel,
      destinationNormalized: input.destinationNormalized,
      otpHash: hashSecret(otp),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      maxAttempts: MAX_ATTEMPTS,
    },
  });

  const delivered = await deliverOtp({
    channel: input.channel,
    destination: input.destinationNormalized,
    purpose: input.purpose,
    otp,
  });

  if (!delivered.ok) {
    await prisma.verificationChallenge.update({
      where: { id: challenge.id },
      data: { supersededAt: new Date() },
    });
    throw new AppError(
      "Verification delivery is not configured for this channel.",
      {
        statusCode: 503,
        code: "DELIVERY_UNAVAILABLE",
        expose: true,
      },
    );
  }

  return { challengeId: challenge.id };
}

export async function verifyChallengeOtp(input: {
  challengeId?: string;
  userId: string;
  purpose?: VerificationPurpose;
  otp: string;
}): Promise<{ challengeId: string; userId: string; purpose: VerificationPurpose }> {
  let challengeId = input.challengeId;
  if (!challengeId) {
    if (!input.purpose) {
      throw new AppError("Invalid or expired verification code.", {
        statusCode: 400,
        code: "INVALID_CHALLENGE",
        expose: true,
      });
    }
    const active = await prisma.verificationChallenge.findFirst({
      where: {
        userId: input.userId,
        purpose: input.purpose,
        consumedAt: null,
        supersededAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
    if (!active) {
      throw new AppError("Invalid or expired verification code.", {
        statusCode: 400,
        code: "INVALID_CHALLENGE",
        expose: true,
      });
    }
    challengeId = active.id;
  }

  const verifyRate = checkRateLimit(
    `otp:verify:${challengeId}`,
    10,
    15 * 60 * 1000,
  );
  if (!verifyRate.allowed) {
    throw new AppError("Too many verification attempts. Try again later.", {
      statusCode: 429,
      code: "RATE_LIMITED",
      expose: true,
    });
  }

  const challenge = await prisma.verificationChallenge.findUnique({
    where: { id: challengeId },
  });

  if (!challenge || challenge.supersededAt || challenge.consumedAt) {
    throw new AppError("Invalid or expired verification code.", {
      statusCode: 400,
      code: "INVALID_CHALLENGE",
      expose: true,
    });
  }

  if (challenge.userId !== input.userId) {
    throw new AppError("Invalid or expired verification code.", {
      statusCode: 400,
      code: "INVALID_CHALLENGE",
      expose: true,
    });
  }

  if (input.purpose && challenge.purpose !== input.purpose) {
    throw new AppError("Invalid or expired verification code.", {
      statusCode: 400,
      code: "INVALID_CHALLENGE",
      expose: true,
    });
  }

  if (challenge.expiresAt.getTime() < Date.now()) {
    throw new AppError("Verification code has expired.", {
      statusCode: 400,
      code: "OTP_EXPIRED",
      expose: true,
    });
  }

  if (challenge.attemptCount >= challenge.maxAttempts) {
    throw new AppError("Too many failed attempts. Request a new code.", {
      statusCode: 400,
      code: "OTP_ATTEMPTS_EXCEEDED",
      expose: true,
    });
  }

  const valid = verifySecret(input.otp.trim(), challenge.otpHash);
  if (!valid) {
    await prisma.verificationChallenge.update({
      where: { id: challenge.id },
      data: {
        attemptCount: { increment: 1 },
        lastAttemptAt: new Date(),
      },
    });
    throw new AppError("Invalid verification code.", {
      statusCode: 400,
      code: "OTP_INVALID",
      expose: true,
    });
  }

  await prisma.verificationChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  return {
    challengeId: challenge.id,
    userId: challenge.userId,
    purpose: challenge.purpose,
  };
}

export async function invalidateOutstandingPasswordReset(userId: string) {
  await prisma.verificationChallenge.updateMany({
    where: {
      userId,
      purpose: "PASSWORD_RESET",
      consumedAt: null,
      supersededAt: null,
    },
    data: { supersededAt: new Date() },
  });
  await prisma.passwordResetSession.updateMany({
    where: { userId, consumedAt: null },
    data: { consumedAt: new Date() },
  });
}
