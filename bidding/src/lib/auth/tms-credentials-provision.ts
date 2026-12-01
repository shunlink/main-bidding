import type { MembershipKind, OnboardingKind, User } from "@prisma/client";

import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { prisma } from "@/lib/db";
import { getTmsIntegrationConfig } from "@/lib/env";
import {
  type TmsVerifyCredentialsResponse,
  tmsVerifyCredentialsResponseSchema,
} from "@/lib/integration/tms-schemas";

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export async function verifyTmsCredentials(
  email: string,
  password: string,
): Promise<TmsVerifyCredentialsResponse | null> {
  const config = getTmsIntegrationConfig();
  if (!config) {
    return null;
  }

  const response = await fetch(
    `${config.baseUrl}/api/integration/bidding/verify-credentials`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tms-integration-secret": config.secret,
      },
      body: JSON.stringify({ email: normalizeEmail(email), password }),
    },
  );

  if (!response.ok) {
    return null;
  }

  try {
    const body = (await response.json()) as unknown;
    const parsed = tmsVerifyCredentialsResponseSchema.safeParse(body);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function provisionLocalUserFromTms(
  payload: TmsVerifyCredentialsResponse,
): Promise<User> {
  const email = normalizeEmail(payload.user.email);
  const kind = payload.company.kind as MembershipKind;
  const onboardingKind = payload.company.kind as OnboardingKind;
  const tmsCompanyId = payload.company.tmsCompanyId;

  const { user, companyId } = await prisma.$transaction(async (tx) => {
    const row = await tx.user.upsert({
      where: { email },
      create: {
        email,
        name: payload.user.name ?? null,
        passwordHash: payload.user.passwordHash,
        phone: payload.user.phone ?? null,
        emailVerified: payload.user.emailVerified ? new Date() : null,
        phoneVerified: payload.user.phoneVerified ? new Date() : null,
      },
      update: {
        name: payload.user.name ?? undefined,
        passwordHash: payload.user.passwordHash,
        ...(payload.user.phone !== undefined
          ? { phone: payload.user.phone ?? null }
          : {}),
        ...(payload.user.emailVerified ? { emailVerified: new Date() } : {}),
        ...(payload.user.phoneVerified ? { phoneVerified: new Date() } : {}),
      },
    });

    let company =
      kind === "CLIENT"
        ? await tx.company.findUnique({
            where: { tmsClientId: tmsCompanyId },
          })
        : await tx.company.findUnique({
            where: { tmsVendorId: tmsCompanyId },
          });

    if (!company) {
      const membership = await tx.platformMembership.findFirst({
        where: { userId: row.id, kind },
        include: { company: true },
      });
      company = membership?.company ?? null;
    }

    const companyData = {
      legalName: payload.company.legalName,
      tradeName: payload.company.tradeName ?? null,
      status: "ACTIVE" as const,
      contactEmail: email,
      contactPhone: payload.user.phone ?? null,
      ...(kind === "CLIENT"
        ? { tmsClientId: tmsCompanyId }
        : { tmsVendorId: tmsCompanyId }),
    };

    if (company) {
      company = await tx.company.update({
        where: { id: company.id },
        data: companyData,
      });
    } else {
      company = await tx.company.create({ data: companyData });
    }

    await tx.platformMembership.upsert({
      where: {
        userId_companyId_kind: {
          userId: row.id,
          companyId: company.id,
          kind,
        },
      },
      create: {
        userId: row.id,
        companyId: company.id,
        kind,
        role: "COMPANY_ADMIN",
        isActive: true,
      },
      update: {
        role: "COMPANY_ADMIN",
        isActive: true,
      },
    });

    const application = await tx.onboardingApplication.findFirst({
      where: { companyId: company.id, kind: onboardingKind },
      orderBy: { createdAt: "desc" },
    });

    if (application) {
      await tx.onboardingApplication.update({
        where: { id: application.id },
        data: {
          status: "APPROVED",
          reviewedAt: new Date(),
          submittedAt: application.submittedAt ?? new Date(),
          adminMessage: "Approved via TMS credentials sync",
        },
      });
    } else {
      await tx.onboardingApplication.create({
        data: {
          companyId: company.id,
          kind: onboardingKind,
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
          adminMessage: "Approved via TMS credentials sync",
        },
      });
    }

    return { user: row, companyId: company.id };
  });

  await logAuditEvent({
    actorUserId: user.id,
    companyId,
    entityType: "User",
    entityId: user.id,
    action: "TMS_CREDENTIALS_PROVISIONED",
    metadata: {
      kind: payload.company.kind,
      tmsCompanyId,
    },
  });

  return user;
}
