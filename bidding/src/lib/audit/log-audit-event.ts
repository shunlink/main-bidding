import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function logAuditEvent(input: {
  actorUserId?: string | null;
  companyId?: string | null;
  entityType: string;
  entityId: string;
  action: string;
  metadata?: Prisma.InputJsonValue;
}) {
  await prisma.auditEvent.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      companyId: input.companyId ?? null,
      entityType: input.entityType,
      entityId: input.entityId,
      action: input.action,
      metadata: input.metadata ?? {},
    },
  });
}
