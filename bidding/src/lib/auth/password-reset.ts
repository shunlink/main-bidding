import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { AppError } from "@/lib/security/errors";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  createVerificationChallenge,
  invalidateOutstandingPasswordReset,
  verifyChallengeOtp,
} from "@/lib/otp/challenge-service";
import {
  generateSecureToken,
  hashToken,
} from "@/lib/otp/crypto";
import {
  normalizeEmail,
  normalizeMobile,
  passwordSchema,
} from "@/lib/validation/india";
import { logAuditEvent } from "@/lib/audit/log-audit-event";

const GENERIC =
  "If an account exists, a verification code will be sent shortly.";

export async function initiatePasswordReset(identifier: string) {
  const limited = checkRateLimit(
    `pwd-reset:init:${identifier}`,
    5,
    15 * 60 * 1000,
  );
  if (!limited.allowed) {
    throw new AppError("Too many requests. Try again later.", {
      statusCode: 429,
      code: "RATE_LIMITED",
      expose: true,
    });
  }

  const trimmed = identifier.trim();
  const isEmail = trimmed.includes("@");
  const email = isEmail ? normalizeEmail(trimmed) : null;
  const mobile = !isEmail ? normalizeMobile(trimmed) : null;

  const user = email
    ? await prisma.user.findUnique({ where: { email } })
    : mobile
      ? await prisma.user.findUnique({ where: { phone: mobile } })
      : null;

  if (!user) {
    return { message: GENERIC, challengeId: null as string | null, userId: null };
  }

  await invalidateOutstandingPasswordReset(user.id);

  const channel = email ? ("EMAIL" as const) : ("MOBILE" as const);
  const destination = email ?? mobile!;

  const { challengeId } = await createVerificationChallenge({
    userId: user.id,
    purpose: "PASSWORD_RESET",
    channel,
    destinationNormalized: destination,
  });

  return { message: GENERIC, challengeId, userId: user.id };
}

export async function verifyPasswordResetOtp(input: {
  identifier: string;
  challengeId: string;
  otp: string;
}) {
  const trimmed = input.identifier.trim();
  const isEmail = trimmed.includes("@");
  const user = isEmail
    ? await prisma.user.findUnique({
        where: { email: normalizeEmail(trimmed) },
      })
    : await prisma.user.findUnique({
        where: { phone: normalizeMobile(trimmed) },
      });

  if (!user) {
    throw new AppError("Invalid or expired verification code.", {
      statusCode: 400,
      code: "INVALID_CHALLENGE",
      expose: true,
    });
  }

  const verified = await verifyChallengeOtp({
    challengeId: input.challengeId,
    userId: user.id,
    purpose: "PASSWORD_RESET",
    otp: input.otp,
  });

  const challenge = await prisma.verificationChallenge.findUnique({
    where: { id: verified.challengeId },
  });
  if (!challenge || challenge.purpose !== "PASSWORD_RESET") {
    throw new AppError("Invalid or expired verification code.", {
      statusCode: 400,
      code: "INVALID_CHALLENGE",
      expose: true,
    });
  }

  const token = generateSecureToken();
  const session = await prisma.passwordResetSession.create({
    data: {
      userId: user.id,
      challengeId: challenge.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  return { resetToken: token, resetSessionId: session.id };
}

export async function completePasswordReset(input: {
  resetToken: string;
  password: string;
  passwordConfirm: string;
}) {
  const parsed = passwordSchema.safeParse(input.password);
  if (!parsed.success || input.password !== input.passwordConfirm) {
    throw new AppError("Invalid password.", {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  const tokenHash = hashToken(input.resetToken);
  const session = await prisma.passwordResetSession.findUnique({
    where: { tokenHash },
  });

  if (!session || session.consumedAt || session.expiresAt.getTime() < Date.now()) {
    throw new AppError("Reset link expired. Start again.", {
      statusCode: 400,
      code: "RESET_EXPIRED",
      expose: true,
    });
  }

  const passwordHash = await hashPassword(input.password);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: session.userId },
      data: { passwordHash },
    });
    await tx.passwordResetSession.update({
      where: { id: session.id },
      data: { consumedAt: new Date() },
    });
    await tx.session.deleteMany({ where: { userId: session.userId } });
    await tx.verificationChallenge.updateMany({
      where: {
        userId: session.userId,
        purpose: "PASSWORD_RESET",
        consumedAt: null,
        supersededAt: null,
      },
      data: { supersededAt: new Date() },
    });
  });

  await logAuditEvent({
    actorUserId: session.userId,
    entityType: "User",
    entityId: session.userId,
    action: "PASSWORD_RESET_COMPLETED",
  });

  return { ok: true };
}
