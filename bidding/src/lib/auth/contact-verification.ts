import { prisma } from "@/lib/db";
import { createVerificationChallenge } from "@/lib/otp/challenge-service";
import { AppError } from "@/lib/security/errors";

export async function initiateEmailVerification(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.emailVerified) {
    return { alreadyVerified: true as const };
  }
  await createVerificationChallenge({
    userId,
    purpose: "EMAIL_VERIFY",
    channel: "EMAIL",
    destinationNormalized: user.email,
  });
  return { channel: "EMAIL" as const };
}

export async function initiateMobileVerification(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.phone) {
    throw new AppError("Add a mobile number to your profile before verifying.", {
      statusCode: 400,
      code: "MOBILE_NOT_ON_FILE",
      expose: true,
    });
  }
  if (user.phoneVerified) {
    return { alreadyVerified: true as const };
  }
  await createVerificationChallenge({
    userId,
    purpose: "MOBILE_VERIFY",
    channel: "MOBILE",
    destinationNormalized: user.phone,
  });
  return { channel: "MOBILE" as const };
}

export async function markContactVerified(input: {
  userId: string;
  purpose: "EMAIL_VERIFY" | "MOBILE_VERIFY";
}) {
  if (input.purpose === "EMAIL_VERIFY") {
    await prisma.user.update({
      where: { id: input.userId },
      data: { emailVerified: new Date() },
    });
  } else {
    await prisma.user.update({
      where: { id: input.userId },
      data: { phoneVerified: new Date() },
    });
  }
}
