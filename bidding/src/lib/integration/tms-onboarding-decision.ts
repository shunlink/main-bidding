import type { OnboardingStatus } from "@prisma/client";

import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";
import {
  type TmsOnboardingDecisionBody,
  tmsOnboardingDecisionBodySchema,
} from "@/lib/integration/tms-schemas";

const DECIDABLE: OnboardingStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUESTED",
];

export async function applyTmsOnboardingDecision(raw: unknown) {
  const parsed = tmsOnboardingDecisionBodySchema.safeParse(raw);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid onboarding decision payload.";
    throw new AppError(message, {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }

  const body: TmsOnboardingDecisionBody = parsed.data;
  const application = await prisma.onboardingApplication.findUnique({
    where: { id: body.biddingApplicationId },
    include: { company: true },
  });

  if (!application) {
    throw new AppError("Application not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  if (application.status === body.status) {
    return {
      ok: true,
      applicationId: application.id,
      status: application.status,
      idempotent: true as const,
    };
  }

  if (!DECIDABLE.includes(application.status)) {
    throw new AppError("Application is not awaiting a TMS decision.", {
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

  const remarks = body.remarks?.trim() || null;
  const previousStatus = application.status;

  await prisma.$transaction(async (tx) => {
    const updated = await tx.onboardingApplication.updateMany({
      where: { id: application.id, status: previousStatus },
      data: {
        status: body.status,
        reviewedAt: new Date(),
        rejectionReason: body.status === "REJECTED" ? remarks : null,
        adminMessage: remarks,
      },
    });
    if (updated.count !== 1) {
      throw new AppError("Application status changed. Retry the decision.", {
        statusCode: 409,
        code: "CONFLICT",
        expose: true,
      });
    }

    if (body.status === "APPROVED") {
      await tx.company.update({
        where: { id: application.companyId },
        data: { status: "ACTIVE" },
      });
    }

    await tx.onboardingDecision.create({
      data: {
        applicationId: application.id,
        decision: body.status,
        reason: remarks,
        previousStatus,
        newStatus: body.status,
      },
    });
  });

  await logAuditEvent({
    companyId: application.companyId,
    entityType: "OnboardingApplication",
    entityId: application.id,
    action: `TMS_WEBHOOK_${body.status}`,
    metadata: { remarks },
  });

  return {
    ok: true,
    applicationId: application.id,
    status: body.status,
    idempotent: false as const,
  };
}
