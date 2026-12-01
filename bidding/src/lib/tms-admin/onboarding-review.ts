import type { OnboardingDecisionType, OnboardingStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import {
  enqueueOnboardingApprovedSync,
  flushPendingTmsOutbox,
} from "@/lib/integration/outbox-processor";
import { getTmsIntegrationConfig } from "@/lib/env";
import type { TmsAdminActor } from "@/lib/tms-admin/auth";

const REVIEWABLE: OnboardingStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUESTED",
];

export async function listPendingApplications() {
  return prisma.onboardingApplication.findMany({
    where: { status: { in: REVIEWABLE } },
    orderBy: { submittedAt: "asc" },
    include: {
      company: {
        select: {
          id: true,
          legalName: true,
          pan: true,
          gstin: true,
          contactEmail: true,
          contactPhone: true,
          isGstRegistered: true,
        },
      },
    },
  });
}

export async function getApplicationDetail(applicationId: string) {
  const application = await prisma.onboardingApplication.findUnique({
    where: { id: applicationId },
    include: {
      company: {
        include: {
          kycDocuments: true,
          vehicles: true,
          drivers: true,
        },
      },
      decisions: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!application) {
    throw new AppError("Application not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return application;
}

type DecisionInput = {
  applicationId: string;
  decision: "APPROVED" | "REJECTED" | "ADDITIONAL_INFO_REQUESTED";
  reason?: string;
  actor: TmsAdminActor;
  expectedStatus: OnboardingStatus;
};

function mapDecision(decision: DecisionInput["decision"]): OnboardingDecisionType {
  return decision;
}

export async function decideOnboardingApplication(input: DecisionInput) {
  const application = await prisma.onboardingApplication.findUnique({
    where: { id: input.applicationId },
    include: { company: true },
  });

  if (!application) {
    throw new AppError("Application not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (application.status !== input.expectedStatus) {
    throw new AppError("Application status changed. Refresh and try again.", {
      statusCode: 409,
      code: "CONFLICT",
      expose: true,
    });
  }

  if (!application.submittedAt) {
    throw new AppError("Unsubmitted applications cannot be decided.", {
      statusCode: 400,
      code: "NOT_SUBMITTED",
      expose: true,
    });
  }

  const membershipAdmins = await prisma.platformMembership.findMany({
    where: {
      companyId: application.companyId,
      role: "COMPANY_ADMIN",
      isActive: true,
    },
    select: { userId: true },
  });
  const applicantUserIds = new Set(membershipAdmins.map((m) => m.userId));
  const actorUser = await prisma.user.findUnique({
    where: { email: input.actor.email },
    select: { id: true },
  });
  if (actorUser && applicantUserIds.has(actorUser.id)) {
    throw new AppError("Self-approval is not permitted.", {
      statusCode: 403,
      code: "SELF_APPROVAL",
      expose: true,
    });
  }

  const newStatus: OnboardingStatus = input.decision;
  const reasonRequired =
    input.decision === "REJECTED" ||
    input.decision === "ADDITIONAL_INFO_REQUESTED";
  if (reasonRequired && !input.reason?.trim()) {
    throw new AppError("A reason is required for this decision.", {
      statusCode: 400,
      code: "REASON_REQUIRED",
      expose: true,
    });
  }

  await prisma.$transaction(async (tx) => {
    const updated = await tx.onboardingApplication.updateMany({
      where: { id: application.id, status: input.expectedStatus },
      data: {
        status: newStatus,
        reviewedAt: new Date(),
        rejectionReason:
          input.decision === "REJECTED" ? input.reason?.trim() : null,
        adminMessage:
          input.decision === "ADDITIONAL_INFO_REQUESTED"
            ? input.reason?.trim()
            : input.decision === "REJECTED"
              ? input.reason?.trim()
              : null,
      },
    });
    if (updated.count !== 1) {
      throw new AppError("Application status changed. Refresh and try again.", {
        statusCode: 409,
        code: "CONFLICT",
        expose: true,
      });
    }

    if (input.decision === "APPROVED") {
      await tx.company.update({
        where: { id: application.companyId },
        data: { status: "ACTIVE" },
      });
    }

    await tx.onboardingDecision.create({
      data: {
        applicationId: application.id,
        decision: mapDecision(input.decision),
        reason: input.reason?.trim(),
        tmsActorId: input.actor.tmsUserId,
        tmsActorEmail: input.actor.email,
        previousStatus: input.expectedStatus,
        newStatus,
      },
    });
  });

  await logAuditEvent({
    companyId: application.companyId,
    entityType: "OnboardingApplication",
    entityId: application.id,
    action: `TMS_${input.decision}`,
    metadata: {
      tmsActorId: input.actor.tmsUserId,
      tmsActorEmail: input.actor.email,
      tmsActorRole: input.actor.role,
      decidedAt: new Date().toISOString(),
    },
  });

  if (input.decision === "APPROVED") {
    await enqueueOnboardingApprovedSync({
      applicationId: application.id,
      companyId: application.companyId,
      actor: {
        tmsUserId: input.actor.tmsUserId,
        email: input.actor.email,
      },
    });
    if (getTmsIntegrationConfig()) {
      await flushPendingTmsOutbox();
    }
  }

  return { ok: true, status: newStatus };
}

export async function markUnderReview(applicationId: string, actor: TmsAdminActor) {
  const application = await prisma.onboardingApplication.findUnique({
    where: { id: applicationId },
  });
  if (!application || application.status !== "SUBMITTED") {
    return application;
  }
  await prisma.onboardingApplication.update({
    where: { id: applicationId },
    data: { status: "UNDER_REVIEW" },
  });
  await logAuditEvent({
    companyId: application.companyId,
    entityType: "OnboardingApplication",
    entityId: applicationId,
    action: "UNDER_REVIEW",
    metadata: { tmsActorEmail: actor.email },
  });
  return prisma.onboardingApplication.findUnique({ where: { id: applicationId } });
}
