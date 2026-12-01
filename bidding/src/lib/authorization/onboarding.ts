import type { MembershipKind, OnboardingStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import {
  CLIENT_LOAD_CREATION_FORBIDDEN_MESSAGE,
  VENDOR_LOAD_PARTICIPATION_FORBIDDEN_MESSAGE,
} from "@/lib/onboarding/verification";
import { AppError } from "@/lib/security/errors";
import { requireCompanyAccess } from "@/lib/authorization/membership";

const APPROVED: OnboardingStatus = "APPROVED";

function forbiddenMessageForKind(kind: MembershipKind): string {
  return kind === "CLIENT"
    ? CLIENT_LOAD_CREATION_FORBIDDEN_MESSAGE
    : VENDOR_LOAD_PARTICIPATION_FORBIDDEN_MESSAGE;
}

export async function getOnboardingApplication(input: {
  companyId: string;
  kind: MembershipKind;
}) {
  return prisma.onboardingApplication.findFirst({
    where: { companyId: input.companyId, kind: input.kind },
    orderBy: { createdAt: "desc" },
  });
}

export async function requireApprovedOnboarding(input: {
  userId: string;
  companyId: string;
  kind: MembershipKind;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: input.kind,
  });

  const application = await getOnboardingApplication({
    companyId: input.companyId,
    kind: input.kind,
  });

  const message = forbiddenMessageForKind(input.kind);

  const company = await prisma.company.findUnique({
    where: { id: input.companyId },
    select: { status: true },
  });

  if (company?.status !== "ACTIVE") {
    throw new AppError(message, {
      statusCode: 403,
      code: "COMPANY_NOT_ACTIVE",
      expose: true,
    });
  }

  if (!application || application.status !== APPROVED) {
    throw new AppError(message, {
      statusCode: 403,
      code: "ONBOARDING_NOT_APPROVED",
      expose: true,
    });
  }

  return application;
}

export async function assertClientCanCreateLoad(input: {
  userId: string;
  companyId: string;
}) {
  return requireApprovedOnboarding({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
  });
}

export async function assertVendorCanParticipateOnLoads(input: {
  userId: string;
  companyId: string;
}) {
  return requireApprovedOnboarding({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
  });
}

export async function assertCanPublishLoadRequirement(input: {
  userId: string;
  companyId: string;
}) {
  return requireApprovedOnboarding({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
  });
}

export async function assertCanSubmitBid(input: {
  userId: string;
  companyId: string;
}) {
  return requireApprovedOnboarding({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
  });
}

export function isEditableOnboardingStatus(status: OnboardingStatus): boolean {
  return (
    status === "DRAFT" ||
    status === "ADDITIONAL_INFO_REQUESTED" ||
    status === "REJECTED"
  );
}
