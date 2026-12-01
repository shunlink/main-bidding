import type { MembershipKind, PlatformRole } from "@prisma/client";

import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

export type ActiveMembership = {
  id: string;
  companyId: string;
  kind: MembershipKind;
  role: PlatformRole;
};

export async function requireUserId(sessionUserId: string | undefined): Promise<string> {
  if (!sessionUserId) {
    throw new AppError("Authentication required.", {
      statusCode: 401,
      code: "UNAUTHENTICATED",
      expose: true,
    });
  }
  return sessionUserId;
}

export async function getActiveMemberships(userId: string): Promise<ActiveMembership[]> {
  const rows = await prisma.platformMembership.findMany({
    where: { userId, isActive: true },
    select: { id: true, companyId: true, kind: true, role: true },
  });
  return rows;
}

export async function requireCompanyAccess(input: {
  userId: string;
  companyId: string;
  kind?: MembershipKind;
  minRole?: PlatformRole;
}): Promise<ActiveMembership> {
  const membership = await prisma.platformMembership.findFirst({
    where: {
      userId: input.userId,
      companyId: input.companyId,
      isActive: true,
      ...(input.kind ? { kind: input.kind } : {}),
    },
    select: { id: true, companyId: true, kind: true, role: true },
  });

  if (!membership) {
    throw new AppError("You do not have access to this company.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }

  if (input.minRole === "COMPANY_ADMIN" && membership.role !== "COMPANY_ADMIN" && membership.role !== "PLATFORM_OPERATOR") {
    throw new AppError("Administrator access required.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }

  return membership;
}
