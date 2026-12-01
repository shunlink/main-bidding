import type { Prisma, TripLinkHandoffStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { getOutboxProcessorConfig, getTmsIntegrationConfig } from "@/lib/env";

import { handoffToTMS } from "@/lib/auction/admin-service";

import { buildAwardHandoffBody } from "./award-handoff-mapper";
import { buildOnboardingApprovedBody } from "./onboarding-sync-builder";
import { postAwardHandoff, postOnboardingApproved } from "./tms-http-client";

export type ProcessOutboxResult = {
  processed: number;
  completed: number;
  failed: number;
  pending: number;
  errors: Array<{ eventId: string; message: string }>;
};

const MAX_BATCH = 20;

type ClaimedEvent = {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Prisma.JsonValue;
  retryCount: number;
};

async function reclaimStaleProcessingEvents(): Promise<number> {
  const { processingLeaseMs } = getOutboxProcessorConfig();
  const staleBefore = new Date(Date.now() - processingLeaseMs);
  const result = await prisma.outboxEvent.updateMany({
    where: {
      status: "PROCESSING",
      OR: [
        { processingStartedAt: { lt: staleBefore } },
        {
          processingStartedAt: null,
          createdAt: { lt: staleBefore },
        },
      ],
    },
    data: {
      status: "PENDING",
      processingStartedAt: null,
      lastError: "Processing lease expired; event reclaimed for retry",
    },
  });
  return result.count;
}

async function claimPendingEvents(): Promise<ClaimedEvent[]> {
  await reclaimStaleProcessingEvents();

  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<ClaimedEvent[]>`
      SELECT id, "aggregateType", "aggregateId", "eventType", payload, "retryCount"
      FROM "OutboxEvent"
      WHERE status = 'PENDING'
      ORDER BY "createdAt" ASC
      LIMIT ${MAX_BATCH}
      FOR UPDATE SKIP LOCKED
    `;
    if (rows.length === 0) {
      return [];
    }
    const ids = rows.map((row) => row.id);
    const now = new Date();
    await tx.outboxEvent.updateMany({
      where: { id: { in: ids }, status: "PENDING" },
      data: { status: "PROCESSING", processingStartedAt: now },
    });
    return rows;
  });
}

async function handleOnboardingApproved(event: ClaimedEvent): Promise<void> {
  const payload = event.payload as {
    applicationId?: string;
    actor?: { tmsUserId?: string; email?: string };
  };
  const applicationId = payload.applicationId ?? event.aggregateId;

  const application = await prisma.onboardingApplication.findUnique({
    where: { id: applicationId },
    include: {
      company: true,
    },
  });
  if (!application || application.status !== "APPROVED") {
    throw new Error("Onboarding application not in APPROVED state");
  }

  const company = application.company;
  if (
    application.kind === "CLIENT" &&
    company.tmsClientId
  ) {
    await markOutboxCompleted(event.id);
    return;
  }
  if (application.kind === "VENDOR" && company.tmsVendorId) {
    await markOutboxCompleted(event.id);
    return;
  }

  const kycDocuments = await prisma.kycDocument.findMany({
    where: { companyId: company.id },
  });

  const body = buildOnboardingApprovedBody({
    application,
    company,
    kycDocuments,
    actor: payload.actor,
    status: "APPROVED",
  });

  const result = await postOnboardingApproved(body);
  if (!result.ok) {
    await handleFailure(event, result.error.message, result.error.retryable);
    return;
  }

  await prisma.$transaction(async (tx) => {
    if (result.data.tmsPartyId) {
      if (application.kind === "CLIENT") {
        await tx.company.update({
          where: { id: company.id },
          data: { tmsClientId: result.data.tmsPartyId },
        });
      } else {
        await tx.company.update({
          where: { id: company.id },
          data: { tmsVendorId: result.data.tmsPartyId },
        });
      }
    }
    await tx.outboxEvent.update({
      where: { id: event.id },
      data: {
        status: "COMPLETED",
        processedAt: new Date(),
        lastError: null,
        processingStartedAt: null,
      },
    });
  });
}

async function handleOnboardingSubmitted(event: ClaimedEvent): Promise<void> {
  const payload = event.payload as { applicationId?: string };
  const applicationId = payload.applicationId ?? event.aggregateId;

  const application = await prisma.onboardingApplication.findUnique({
    where: { id: applicationId },
    include: { company: true },
  });
  if (!application || application.status !== "SUBMITTED") {
    throw new Error("Onboarding application not in SUBMITTED state");
  }

  const kycDocuments = await prisma.kycDocument.findMany({
    where: { companyId: application.companyId },
  });

  const body = buildOnboardingApprovedBody({
    application,
    company: application.company,
    kycDocuments,
    status: "SUBMITTED",
  });

  const result = await postOnboardingApproved(body);
  if (!result.ok) {
    await handleFailure(event, result.error.message, result.error.retryable);
    return;
  }

  await prisma.$transaction(async (tx) => {
    if (result.data.tmsPartyId) {
      if (application.kind === "CLIENT") {
        await tx.company.update({
          where: { id: application.companyId },
          data: { tmsClientId: result.data.tmsPartyId },
        });
      } else {
        await tx.company.update({
          where: { id: application.companyId },
          data: { tmsVendorId: result.data.tmsPartyId },
        });
      }
    }
    await tx.outboxEvent.update({
      where: { id: event.id },
      data: {
        status: "COMPLETED",
        processedAt: new Date(),
        lastError: null,
        processingStartedAt: null,
      },
    });
  });
}

async function handleAwardHandoff(event: ClaimedEvent): Promise<void> {
  const thin = event.payload as {
    loadRequirementId?: string;
    bidId?: string;
    idempotencyKey?: string;
  };

  const tripLink = await prisma.tripLink.findFirst({
    where: {
      OR: [
        { idempotencyKey: thin.idempotencyKey ?? "" },
        {
          loadRequirementId: thin.loadRequirementId ?? event.aggregateId,
          bidId: thin.bidId ?? undefined,
        },
      ],
    },
  });

  if (!tripLink) {
    await markOutboxFailed(event.id, "TripLink not found for handoff event");
    return;
  }

  if (tripLink.handoffStatus === "SUCCEEDED") {
    await markOutboxCompleted(event.id);
    return;
  }

  const requirement = await prisma.loadRequirement.findUnique({
    where: { id: tripLink.loadRequirementId },
  });
  const bid = await prisma.bid.findUnique({
    where: { id: tripLink.bidId },
    include: { vendorCompany: true },
  });
  const acceptance = await prisma.bidAcceptance.findUnique({
    where: { id: tripLink.bidAcceptanceId },
  });
  const clientCompany = requirement
    ? await prisma.company.findUnique({
        where: { id: requirement.clientCompanyId },
        select: { id: true, tmsClientId: true },
      })
    : null;

  if (!requirement || !bid || !acceptance || !clientCompany) {
    await markOutboxFailed(event.id, "Missing award handoff entities");
    return;
  }

  const acceptedOffer = await prisma.bidOffer.findUnique({
    where: { id: acceptance.acceptedOfferId },
  });
  if (!acceptedOffer) {
    await markOutboxFailed(event.id, "Accepted offer not found");
    return;
  }

  let body;
  try {
    body = buildAwardHandoffBody({
      requirement,
      bid,
      acceptance,
      acceptedOffer,
      idempotencyKey: tripLink.idempotencyKey,
      clientCompany,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Mapper error";
    await handleFailure(event, message, true);
    await prisma.tripLink.update({
      where: { id: tripLink.id },
      data: {
        handoffStatus: "PENDING",
        attemptCount: { increment: 1 },
        lastError: message,
      },
    });
    return;
  }

  await prisma.tripLink.update({
    where: { id: tripLink.id },
    data: { handoffStatus: "IN_PROGRESS" },
  });

  const result = await postAwardHandoff(body);
  if (!result.ok) {
    await prisma.tripLink.update({
      where: { id: tripLink.id },
      data: {
        handoffStatus: result.error.retryable ? "PENDING" : "FAILED",
        attemptCount: { increment: 1 },
        lastError: result.error.message,
      },
    });
    await handleFailure(event, result.error.message, result.error.retryable);
    return;
  }

  const indentRef =
    result.data.indentNumber ?? result.data.indentId ?? tripLink.tmsIndentRef;

  await prisma.$transaction(async (tx) => {
    await tx.tripLink.update({
      where: { id: tripLink.id },
      data: {
        handoffStatus: "SUCCEEDED",
        tmsIndentRef: indentRef,
        tmsIndentId: result.data.indentId,
        tmsIndentNumber: result.data.indentNumber ?? null,
        lastError: null,
      },
    });
    await tx.outboxEvent.update({
      where: { id: event.id },
      data: {
        status: "COMPLETED",
        processedAt: new Date(),
        lastError: null,
        processingStartedAt: null,
      },
    });
  });
}

async function markOutboxCompleted(eventId: string) {
  await prisma.outboxEvent.update({
    where: { id: eventId },
    data: {
      status: "COMPLETED",
      processedAt: new Date(),
      lastError: null,
      processingStartedAt: null,
    },
  });
}

async function markOutboxFailed(eventId: string, message: string) {
  await prisma.outboxEvent.update({
    where: { id: eventId },
    data: {
      status: "FAILED",
      lastError: message,
      processedAt: new Date(),
      processingStartedAt: null,
    },
  });
}

async function handleFailure(
  event: ClaimedEvent,
  message: string,
  retryable: boolean,
) {
  const { maxRetries } = getOutboxProcessorConfig();
  const nextRetryCount = event.retryCount + 1;

  if (retryable && nextRetryCount >= maxRetries) {
    await markOutboxFailed(
      event.id,
      `${message} (max retries ${maxRetries} exceeded)`,
    );
    return;
  }

  if (retryable) {
    await prisma.outboxEvent.update({
      where: { id: event.id },
      data: {
        status: "PENDING",
        retryCount: { increment: 1 },
        lastError: message,
        processingStartedAt: null,
      },
    });
    return;
  }
  await markOutboxFailed(event.id, message);
}

async function handleCuratedAwardHandoff(event: ClaimedEvent): Promise<void> {
  const payload = event.payload as { requirementId?: string };
  const requirementId = payload.requirementId?.trim() || event.aggregateId;
  try {
    await handoffToTMS(requirementId);
    await markOutboxCompleted(event.id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Curated handoff failed";
    const retryable = !(error instanceof Error && message.includes("not configured"));
    await handleFailure(event, message, retryable);
  }
}

async function dispatchEvent(event: ClaimedEvent): Promise<void> {
  switch (event.eventType) {
    case "TMS_ONBOARDING_APPROVED_REQUESTED":
      await handleOnboardingApproved(event);
      return;
    case "TMS_ONBOARDING_SUBMITTED_REQUESTED":
      await handleOnboardingSubmitted(event);
      return;
    case "TMS_INDENT_HANDOFF_REQUESTED":
      await handleAwardHandoff(event);
      return;
    case "TMS_CURATED_AWARD_HANDOFF_REQUESTED":
      await handleCuratedAwardHandoff(event);
      return;
    default:
      await markOutboxFailed(event.id, `Unknown event type: ${event.eventType}`);
  }
}

export type OutboxQueueMetrics = {
  pending: number;
  processing: number;
  failed: number;
  completed: number;
  oldestPendingCreatedAt: string | null;
  maxRetryCountAmongPending: number;
  staleProcessingReclaimedLastBatch: number;
};

export async function getOutboxQueueMetrics(): Promise<OutboxQueueMetrics> {
  const [pending, processing, failed, completed, oldestPending, maxRetry] =
    await Promise.all([
      prisma.outboxEvent.count({ where: { status: "PENDING" } }),
      prisma.outboxEvent.count({ where: { status: "PROCESSING" } }),
      prisma.outboxEvent.count({ where: { status: "FAILED" } }),
      prisma.outboxEvent.count({ where: { status: "COMPLETED" } }),
      prisma.outboxEvent.findFirst({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true },
      }),
      prisma.outboxEvent.aggregate({
        where: { status: "PENDING" },
        _max: { retryCount: true },
      }),
    ]);

  return {
    pending,
    processing,
    failed,
    completed,
    oldestPendingCreatedAt: oldestPending?.createdAt.toISOString() ?? null,
    maxRetryCountAmongPending: maxRetry._max.retryCount ?? 0,
    staleProcessingReclaimedLastBatch: 0,
  };
}

export async function processOutboxBatch(): Promise<ProcessOutboxResult> {
  if (!getTmsIntegrationConfig()) {
    return {
      processed: 0,
      completed: 0,
      failed: 0,
      pending: 0,
      errors: [{ eventId: "-", message: "TMS integration is not configured" }],
    };
  }

  const claimed = await claimPendingEvents();
  const result: ProcessOutboxResult = {
    processed: claimed.length,
    completed: 0,
    failed: 0,
    pending: 0,
    errors: [],
  };

  for (const event of claimed) {
    try {
      await dispatchEvent(event);
      const fresh = await prisma.outboxEvent.findUnique({
        where: { id: event.id },
      });
      if (fresh?.status === "COMPLETED") result.completed += 1;
      else if (fresh?.status === "FAILED") result.failed += 1;
      else if (fresh?.status === "PENDING") result.pending += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Processing error";
      result.errors.push({ eventId: event.id, message });
      await handleFailure(event, message, true);
      result.pending += 1;
    }
  }

  return result;
}

export async function enqueueOnboardingApprovedSync(input: {
  applicationId: string;
  companyId: string;
  actor?: { tmsUserId?: string; email?: string };
}) {
  const existing = await prisma.outboxEvent.findFirst({
    where: {
      eventType: "TMS_ONBOARDING_APPROVED_REQUESTED",
      aggregateId: input.applicationId,
      status: { in: ["PENDING", "PROCESSING", "COMPLETED"] },
    },
  });
  if (existing) {
    return existing.id;
  }

  const created = await prisma.outboxEvent.create({
    data: {
      aggregateType: "OnboardingApplication",
      aggregateId: input.applicationId,
      eventType: "TMS_ONBOARDING_APPROVED_REQUESTED",
      payload: {
        applicationId: input.applicationId,
        companyId: input.companyId,
        actor: input.actor ?? null,
      },
    },
  });
  return created.id;
}

export async function enqueueOnboardingSubmittedSync(input: {
  applicationId: string;
  companyId: string;
}) {
  const existing = await prisma.outboxEvent.findFirst({
    where: {
      eventType: "TMS_ONBOARDING_SUBMITTED_REQUESTED",
      aggregateId: input.applicationId,
      status: { in: ["PENDING", "PROCESSING", "COMPLETED"] },
    },
  });
  if (existing) {
    return existing.id;
  }

  const created = await prisma.outboxEvent.create({
    data: {
      aggregateType: "OnboardingApplication",
      aggregateId: input.applicationId,
      eventType: "TMS_ONBOARDING_SUBMITTED_REQUESTED",
      payload: {
        applicationId: input.applicationId,
        companyId: input.companyId,
      },
    },
  });
  return created.id;
}

export type TripLinkHandoffSummary = {
  handoffStatus: TripLinkHandoffStatus;
  tmsIndentRef: string | null;
  tmsIndentId: string | null;
  tmsIndentNumber: string | null;
  lastError: string | null;
};

async function loadTripLinkHandoffSummary(
  tripLinkId: string,
): Promise<TripLinkHandoffSummary> {
  const link = await prisma.tripLink.findUnique({ where: { id: tripLinkId } });
  return {
    handoffStatus: link?.handoffStatus ?? "PENDING",
    tmsIndentRef: link?.tmsIndentRef ?? null,
    tmsIndentId: link?.tmsIndentId ?? null,
    tmsIndentNumber: link?.tmsIndentNumber ?? null,
    lastError: link?.lastError ?? null,
  };
}

/**
 * Runs the outbox worker until this trip link reaches a terminal handoff state or
 * no further progress is made. Called automatically after client award.
 */
export async function syncTripLinkHandoffFromOutbox(input: {
  tripLinkId: string;
  maxRounds?: number;
}): Promise<TripLinkHandoffSummary> {
  if (!input.tripLinkId) {
    return {
      handoffStatus: "PENDING",
      tmsIndentRef: null,
      tmsIndentId: null,
      tmsIndentNumber: null,
      lastError: null,
    };
  }

  if (!getTmsIntegrationConfig()) {
    return loadTripLinkHandoffSummary(input.tripLinkId);
  }

  const maxRounds = input.maxRounds ?? 8;
  for (let round = 0; round < maxRounds; round++) {
    const before = await loadTripLinkHandoffSummary(input.tripLinkId);
    if (before.handoffStatus === "SUCCEEDED" || before.handoffStatus === "FAILED") {
      return before;
    }

    const batch = await processOutboxBatch();
    const after = await loadTripLinkHandoffSummary(input.tripLinkId);
    if (after.handoffStatus === "SUCCEEDED" || after.handoffStatus === "FAILED") {
      return after;
    }

    if (batch.processed === 0) {
      break;
    }
  }

  return loadTripLinkHandoffSummary(input.tripLinkId);
}

/** Process all pending TMS outbox events (e.g. after onboarding approval). */
export async function flushPendingTmsOutbox(maxRounds = 5): Promise<ProcessOutboxResult> {
  if (!getTmsIntegrationConfig()) {
    return {
      processed: 0,
      completed: 0,
      failed: 0,
      pending: 0,
      errors: [{ eventId: "-", message: "TMS integration is not configured" }],
    };
  }

  let last: ProcessOutboxResult = {
    processed: 0,
    completed: 0,
    failed: 0,
    pending: 0,
    errors: [],
  };
  for (let i = 0; i < maxRounds; i++) {
    last = await processOutboxBatch();
    if (last.processed === 0) {
      break;
    }
  }
  return last;
}
