import type { LoadRequirement, Prisma } from "@prisma/client";
import Decimal from "decimal.js";
import { z } from "zod";

import { matchesPickupDateWindow } from "@/features/client-requirements/list-utils";
import type { RequirementsListQuery } from "@/features/client-requirements/types";
import type { DashboardSummary } from "@/features/client-requirements/types";
import { REQUIREMENT_STATUSES } from "@/features/client-requirements/types";
import { deriveRequirementTitle } from "@/features/client-requirements/derive-requirement-title";
import { requirementFormSchema } from "@/features/client-requirements/validation";
import { closeDueAuctions } from "@/lib/auction/close-due-auctions";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { assertCanPublishLoadRequirement } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { getActivePricingPolicyVersion } from "@/lib/pricing/active-policy";
import { parseMoneyAmount, roundMarkupRate } from "@/lib/pricing/policy";
import { AppError } from "@/lib/security/errors";

import {
  assertEditableDraft,
  nextStatusForAction,
} from "./lifecycle";
import { requirementStatusesForFilter } from "@/features/client-requirements/status-list-filter";
import {
  formatLocationSummary,
  parseTiming,
  toClientDetail,
  toClientListItem,
  type RouteDetailsJson,
  type TimingJson,
} from "./mappers";
import type {
  CreateRequirementInput,
  UpdateRequirementInput,
} from "./validation-server";

function parseBudgetInr(value?: string): Decimal | null {
  if (!value) return null;
  return parseMoneyAmount(value);
}

function buildPersistenceFromForm(
  data: z.infer<typeof requirementFormSchema> & { singleTruck?: boolean },
): {
  title: string;
  originSummary: string;
  destinationSummary: string;
  routeDetails: RouteDetailsJson;
  timing: TimingJson;
  materialDescription: string;
  quantity: Decimal;
  quantityUnit: CreateRequirementInput["quantityUnit"];
  vehicleType: CreateRequirementInput["vehicleType"];
  vehicleRequirements: string;
  additionalInstructions: string | null;
  clientBudgetAmount: Decimal | null;
  singleTruck: boolean;
} {
  const routeDetails: RouteDetailsJson = {
    pickup: data.pickup,
    destination: data.destination,
  };
  return {
    title: deriveRequirementTitle(data.pickup, data.destination),
    originSummary: formatLocationSummary(data.pickup),
    destinationSummary: formatLocationSummary(data.destination),
    routeDetails,
    timing: data.timing,
    materialDescription: data.materialDescription,
    quantity: new Decimal(data.quantity),
    quantityUnit: data.quantityUnit,
    vehicleType: data.vehicleType,
    vehicleRequirements: data.vehicleRequirements,
    additionalInstructions: data.additionalInstructions || null,
    clientBudgetAmount: parseBudgetInr(data.clientBudgetInr),
    singleTruck: data.singleTruck ?? true,
  };
}

async function getRequirementForCompany(
  companyId: string,
  requirementId: string,
): Promise<LoadRequirement> {
  const row = await prisma.loadRequirement.findFirst({
    where: { id: requirementId, clientCompanyId: companyId },
  });
  if (!row) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return row;
}

export async function createDraftRequirement(input: {
  userId: string;
  companyId: string;
  body: CreateRequirementInput;
}) {
  await assertCanPublishLoadRequirement({
    userId: input.userId,
    companyId: input.companyId,
  });
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
  });

  const parsed = requirementFormSchema.parse(input.body);
  const persistence = buildPersistenceFromForm({
    ...parsed,
    singleTruck: input.body.singleTruck,
  });

  const created = await prisma.loadRequirement.create({
    data: {
      clientCompanyId: input.companyId,
      createdByUserId: input.userId,
      status: "DRAFT",
      ...persistence,
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "LoadRequirement",
    entityId: created.id,
    action: "CREATED",
    metadata: { status: created.status },
  });

  return toClientDetail(created, { includeClientBudget: true });
}

export async function updateDraftRequirement(input: {
  userId: string;
  companyId: string;
  requirementId: string;
  body: UpdateRequirementInput;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
  });

  const existing = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );
  assertEditableDraft(existing.status);

  if (existing.version !== input.body.expectedVersion) {
    throw new AppError(
      "This requirement was updated elsewhere. Refresh and try again.",
      {
        statusCode: 409,
        code: "VERSION_CONFLICT",
        expose: true,
      },
    );
  }

  const { expectedVersion, ...patch } = input.body;
  const pickup =
    patch.pickup ?? (existing.routeDetails as RouteDetailsJson).pickup;
  const destination =
    patch.destination ?? (existing.routeDetails as RouteDetailsJson).destination;

  const merged = requirementFormSchema.parse({
    pickup,
    destination,
    timing: patch.timing ?? parseTiming(existing.timing),
    materialDescription:
      patch.materialDescription ?? existing.materialDescription,
    quantity:
      patch.quantity ?? new Decimal(existing.quantity.toString()).toNumber(),
    quantityUnit: patch.quantityUnit ?? existing.quantityUnit,
    vehicleType: patch.vehicleType ?? existing.vehicleType,
    vehicleRequirements:
      patch.vehicleRequirements ?? existing.vehicleRequirements,
    clientBudgetInr:
      patch.clientBudgetInr !== undefined
        ? patch.clientBudgetInr
        : existing.clientBudgetAmount
          ? new Decimal(existing.clientBudgetAmount.toString()).toFixed(2)
          : undefined,
    additionalInstructions:
      patch.additionalInstructions ??
      existing.additionalInstructions ??
      "",
  });

  const persistence = buildPersistenceFromForm({
    ...merged,
    singleTruck: patch.singleTruck ?? existing.singleTruck,
  });

  const updated = await prisma.loadRequirement.updateMany({
    where: {
      id: input.requirementId,
      clientCompanyId: input.companyId,
      status: "DRAFT",
      version: expectedVersion,
    },
    data: {
      ...persistence,
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    throw new AppError(
      "Could not save changes. The requirement may have changed status.",
      {
        statusCode: 409,
        code: "UPDATE_CONFLICT",
        expose: true,
      },
    );
  }

  const row = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "LoadRequirement",
    entityId: row.id,
    action: "UPDATED",
    metadata: { version: row.version },
  });

  return toClientDetail(row, { includeClientBudget: true });
}

function listOrderBy(
  query: RequirementsListQuery,
): Prisma.LoadRequirementOrderByWithRelationInput {
  const direction = query.sortDir;
  switch (query.sortBy) {
    case "status":
      return { status: direction };
    case "updatedAt":
      return { updatedAt: direction };
    case "pickupAt":
    default:
      return { updatedAt: direction };
  }
}

export async function listClientRequirements(input: {
  userId: string;
  companyId: string;
  query: RequirementsListQuery;
  includeClientBudget: boolean;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
  });
  await closeDueAuctions({ limit: 20 });

  const search = input.query.search.trim();
  const statusFilter = requirementStatusesForFilter(input.query.status);
  const where: Prisma.LoadRequirementWhereInput = {
    clientCompanyId: input.companyId,
    ...(statusFilter ? { status: { in: statusFilter } } : {}),
    ...(input.query.vehicleType !== "ALL"
      ? { vehicleType: input.query.vehicleType }
      : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { originSummary: { contains: search, mode: "insensitive" } },
            { destinationSummary: { contains: search, mode: "insensitive" } },
            { materialDescription: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  if (input.query.pickupFrom || input.query.pickupTo) {
    const rows = await prisma.loadRequirement.findMany({
      where,
      orderBy: listOrderBy(input.query),
      include: {
        _count: { select: { bids: true } },
      },
    });
    let filtered = rows
      .map((row) => toClientListItem(row))
      .filter((item) =>
        matchesPickupDateWindow(
          item.pickupAt,
          input.query.pickupFrom,
          input.query.pickupTo,
        ),
      );
    if (input.query.sortBy === "pickupAt") {
      filtered = [...filtered].sort((a, b) => {
        const cmp = a.pickupAt.localeCompare(b.pickupAt);
        return input.query.sortDir === "asc" ? cmp : -cmp;
      });
    }
    const start = (input.query.page - 1) * input.query.pageSize;
    return {
      items: filtered.slice(start, start + input.query.pageSize),
      total: filtered.length,
      page: input.query.page,
      pageSize: input.query.pageSize,
    };
  }

  const [total, rows] = await prisma.$transaction([
    prisma.loadRequirement.count({ where }),
    prisma.loadRequirement.findMany({
      where,
      orderBy: listOrderBy(input.query),
      skip: (input.query.page - 1) * input.query.pageSize,
      take: input.query.pageSize,
      include: {
        _count: { select: { bids: true } },
      },
    }),
  ]);

  let items = rows.map((row) => toClientListItem(row));
  if (input.query.sortBy === "pickupAt") {
    items = [...items].sort((a, b) => {
      const cmp = a.pickupAt.localeCompare(b.pickupAt);
      return input.query.sortDir === "asc" ? cmp : -cmp;
    });
  }

  return {
    items,
    total,
    page: input.query.page,
    pageSize: input.query.pageSize,
  };
}

export async function getClientRequirementDetail(input: {
  userId: string;
  companyId: string;
  requirementId: string;
  includeClientBudget: boolean;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
  });
  await closeDueAuctions({ limit: 20 });

  const row = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );
  const detail = toClientDetail(row, {
    includeClientBudget: input.includeClientBudget,
  });

  if (row.status === "AWARDED" && row.awardedBidId) {
    const tripLink = await prisma.tripLink.findFirst({
      where: {
        loadRequirementId: row.id,
        bidId: row.awardedBidId,
      },
      orderBy: { createdAt: "desc" },
    });
    if (tripLink) {
      detail.tmsHandoff = {
        status: tripLink.handoffStatus,
        indentRef: tripLink.tmsIndentRef,
        indentNumber: tripLink.tmsIndentNumber,
      };
    }
  }

  return detail;
}

export async function getClientDashboardSummary(input: {
  userId: string;
  companyId: string;
}): Promise<DashboardSummary> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
  });
  await closeDueAuctions({ limit: 20 });

  const grouped = await prisma.loadRequirement.groupBy({
    by: ["status"],
    where: { clientCompanyId: input.companyId },
    _count: { _all: true },
  });

  const byStatus = REQUIREMENT_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as DashboardSummary["byStatus"],
  );

  let total = 0;
  for (const row of grouped) {
    byStatus[row.status] = row._count._all;
    total += row._count._all;
  }

  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcomingRows = await prisma.loadRequirement.findMany({
    where: {
      clientCompanyId: input.companyId,
      status: { notIn: ["CANCELLED", "CLOSED"] },
    },
    select: { timing: true },
  });

  let upcomingPickups = 0;
  for (const row of upcomingRows) {
    const timing = parseTiming(row.timing);
    const pickup = Date.parse(timing.pickupAt);
    if (
      !Number.isNaN(pickup) &&
      pickup >= now.getTime() &&
      pickup <= weekAhead.getTime()
    ) {
      upcomingPickups += 1;
    }
  }

  return { total, byStatus, upcomingPickups };
}

export async function publishRequirement(input: {
  userId: string;
  companyId: string;
  requirementId: string;
  expectedVersion?: number;
}) {
  await assertCanPublishLoadRequirement({
    userId: input.userId,
    companyId: input.companyId,
  });
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
  });

  const existing = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  if (existing.status === "PUBLISHED") {
    return toClientDetail(existing, { includeClientBudget: true });
  }

  if (existing.status !== "DRAFT") {
    nextStatusForAction(existing.status, "publish");
  }

  if (
    input.expectedVersion !== undefined &&
    existing.version !== input.expectedVersion
  ) {
    throw new AppError(
      "This requirement was updated elsewhere. Refresh and try again.",
      {
        statusCode: 409,
        code: "VERSION_CONFLICT",
        expose: true,
      },
    );
  }

  const formCheck = requirementFormSchema.safeParse({
    pickup: (existing.routeDetails as RouteDetailsJson).pickup,
    destination: (existing.routeDetails as RouteDetailsJson).destination,
    timing: parseTiming(existing.timing),
    materialDescription: existing.materialDescription,
    quantity: new Decimal(existing.quantity.toString()).toNumber(),
    quantityUnit: existing.quantityUnit,
    vehicleType: existing.vehicleType,
    vehicleRequirements: existing.vehicleRequirements,
    clientBudgetInr: existing.clientBudgetAmount
      ? new Decimal(existing.clientBudgetAmount.toString()).toFixed(2)
      : undefined,
    additionalInstructions: existing.additionalInstructions ?? "",
  });

  if (!formCheck.success) {
    throw new AppError(
      "Complete all required fields before publishing.",
      {
        statusCode: 422,
        code: "PUBLISH_VALIDATION_FAILED",
        expose: true,
      },
    );
  }

  const policy = await getActivePricingPolicyVersion();
  const markupRate = roundMarkupRate(
    new Decimal(policy.markupRate.toString()),
  );

  const published = await prisma.$transaction(async (tx) => {
    const updated = await tx.loadRequirement.updateMany({
      where: {
        id: input.requirementId,
        clientCompanyId: input.companyId,
        status: "DRAFT",
        version: existing.version,
      },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        pricingPolicyVersionId: policy.id,
        version: { increment: 1 },
      },
    });

    if (updated.count === 0) {
      const current = await tx.loadRequirement.findFirst({
        where: {
          id: input.requirementId,
          clientCompanyId: input.companyId,
        },
      });
      if (current?.status === "PUBLISHED") {
        return current;
      }
      throw new AppError(
        "Could not publish. The requirement may have changed.",
        {
          statusCode: 409,
          code: "PUBLISH_CONFLICT",
          expose: true,
        },
      );
    }

    await tx.requirementPricingSnapshot.create({
      data: {
        loadRequirementId: input.requirementId,
        pricingPolicyVersionId: policy.id,
        markupRate,
        currencyCode: policy.currencyCode,
        clientBudgetOptional: false,
      },
    });

    return tx.loadRequirement.findFirstOrThrow({
      where: { id: input.requirementId },
    });
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "LoadRequirement",
    entityId: published.id,
    action: "PUBLISHED",
    metadata: {
      pricingPolicyVersionId: policy.id,
      markupRate: markupRate.toString(),
    },
  });

  return toClientDetail(published, { includeClientBudget: true });
}

export async function cancelRequirement(input: {
  userId: string;
  companyId: string;
  requirementId: string;
  reason?: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
  });

  const existing = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  if (existing.status === "CANCELLED") {
    return toClientDetail(existing, { includeClientBudget: true });
  }

  nextStatusForAction(existing.status, "cancel");

  const updated = await prisma.loadRequirement.updateMany({
    where: {
      id: input.requirementId,
      clientCompanyId: input.companyId,
      status: { in: ["DRAFT", "PUBLISHED"] },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    throw new AppError("Could not cancel this requirement.", {
      statusCode: 409,
      code: "CANCEL_CONFLICT",
      expose: true,
    });
  }

  const row = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "LoadRequirement",
    entityId: row.id,
    action: "CANCELLED",
    metadata: input.reason ? { reason: input.reason } : {},
  });

  return toClientDetail(row, { includeClientBudget: true });
}

export async function closeRequirement(input: {
  userId: string;
  companyId: string;
  requirementId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "CLIENT",
    minRole: "COMPANY_ADMIN",
  });

  const existing = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  if (existing.status === "CLOSED") {
    return toClientDetail(existing, { includeClientBudget: true });
  }

  nextStatusForAction(existing.status, "close");

  const updated = await prisma.loadRequirement.updateMany({
    where: {
      id: input.requirementId,
      clientCompanyId: input.companyId,
      status: { in: ["PUBLISHED", "AWARDED"] },
    },
    data: {
      status: "CLOSED",
      version: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    throw new AppError("Could not close this requirement.", {
      statusCode: 409,
      code: "CLOSE_CONFLICT",
      expose: true,
    });
  }

  const row = await getRequirementForCompany(
    input.companyId,
    input.requirementId,
  );

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "LoadRequirement",
    entityId: row.id,
    action: "CLOSED",
  });

  return toClientDetail(row, { includeClientBudget: true });
}
