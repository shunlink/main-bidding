import type { MembershipKind } from "@prisma/client";

import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { AppError } from "@/lib/security/errors";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { registrationSchema } from "@/lib/validation/india";

export async function registerPlatformUser(raw: unknown) {
  const parsed = registrationSchema.safeParse(raw);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid registration details.";
    throw new AppError(message, {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  const data = parsed.data;
  const kind: MembershipKind = data.accountType;
  const rate = checkRateLimit(`register:${data.email}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) {
    throw new AppError("Too many registration attempts. Try again later.", {
      statusCode: 429,
      code: "RATE_LIMITED",
      expose: true,
    });
  }

  const existingEmail = await prisma.user.findUnique({
    where: { email: data.email },
  });
  const existingPhone = await prisma.user.findUnique({
    where: { phone: data.mobile },
  });
  if (existingEmail || existingPhone) {
    return {
      userId: null,
      companyId: null,
      kind,
      alreadyRegistered: true as const,
    };
  }

  // pan/gstin already normalized by registrationSchema transforms
  const pan = data.pan;
  const gstin = data.gstin;

  const passwordHash = await hashPassword(data.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: data.email,
        phone: data.mobile,
        name: data.fullName,
        passwordHash,
      },
    });

    const company = await tx.company.create({
      data: {
        legalName: data.companyName,
        pan,
        gstin,
        isGstRegistered: true,
        contactEmail: data.email,
        contactPhone: data.mobile,
        status: "DRAFT",
      },
    });

    await tx.platformMembership.create({
      data: {
        userId: user.id,
        companyId: company.id,
        kind,
        role: "COMPANY_ADMIN",
      },
    });

    await tx.onboardingApplication.create({
      data: {
        companyId: company.id,
        kind,
        status: "DRAFT",
      },
    });

    return { userId: user.id, companyId: company.id, kind };
  });

  await logAuditEvent({
    actorUserId: result.userId,
    companyId: result.companyId,
    entityType: "User",
    entityId: result.userId,
    action: "REGISTER",
    metadata: { kind: result.kind },
  });

  return { ...result, alreadyRegistered: false as const };
}
