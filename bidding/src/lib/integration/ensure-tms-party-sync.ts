import type { OnboardingKind } from "@prisma/client";

import { prisma } from "@/lib/db";
import { getTmsIntegrationConfig } from "@/lib/env";

import {
  enqueueOnboardingApprovedSync,
  flushPendingTmsOutbox,
} from "./outbox-processor";

/**
 * If onboarding is approved but TMS party id is missing, enqueue + process onboarding sync.
 */
export async function ensureCompanyTmsPartySynced(
  companyId: string,
  kind: OnboardingKind,
): Promise<{ tmsClientId: string | null; tmsVendorId: string | null } | null> {
  if (!getTmsIntegrationConfig()) {
    return null;
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { tmsClientId: true, tmsVendorId: true, status: true },
  });
  if (!company || company.status !== "ACTIVE") {
    return company;
  }

  const hasPartyId =
    kind === "CLIENT" ? Boolean(company.tmsClientId) : Boolean(company.tmsVendorId);
  if (hasPartyId) {
    return company;
  }

  const application = await prisma.onboardingApplication.findFirst({
    where: { companyId, kind, status: "APPROVED" },
    orderBy: { reviewedAt: "desc" },
  });
  if (!application) {
    return company;
  }

  await enqueueOnboardingApprovedSync({
    applicationId: application.id,
    companyId,
  });
  await flushPendingTmsOutbox(6);

  return prisma.company.findUnique({
    where: { id: companyId },
    select: { tmsClientId: true, tmsVendorId: true },
  });
}
