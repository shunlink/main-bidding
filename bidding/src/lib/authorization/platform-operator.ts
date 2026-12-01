import { timingSafeEqual } from "node:crypto";

import { auth } from "@/lib/auth";
import { getTmsIntegrationConfig } from "@/lib/env";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import { requireUserId } from "@/lib/authorization/membership";

export type AdminAuthResult =
  | { via: "integration" }
  | { via: "session"; userId: string };

function secretMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function readIntegrationSecretFromRequest(request: Request): string | null {
  const dedicatedHeader = request.headers.get("x-tms-integration-secret");
  if (dedicatedHeader) {
    return dedicatedHeader;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice("Bearer ".length);
  }

  return null;
}

function getExpectedIntegrationSecrets(): string[] {
  const secrets = new Set<string>();
  const integration =
    getTmsIntegrationConfig()?.secret ??
    process.env.BIDDING_TMS_INTEGRATION_SECRET;
  if (integration) {
    secrets.add(integration);
  }
  const admin = process.env.BIDDING_TMS_ADMIN_SECRET;
  if (admin) {
    secrets.add(admin);
  }
  return [...secrets];
}

export function isValidTmsIntegrationSecret(request: Request): boolean {
  const expectedSecrets = getExpectedIntegrationSecrets();
  if (expectedSecrets.length === 0) {
    return false;
  }

  const provided = readIntegrationSecretFromRequest(request);
  if (!provided) {
    return false;
  }

  return expectedSecrets.some((expected) => secretMatches(provided, expected));
}

export async function requirePlatformOperator(userId: string): Promise<void> {
  const membership = await prisma.platformMembership.findFirst({
    where: {
      userId,
      isActive: true,
      role: "PLATFORM_OPERATOR",
    },
    select: { id: true },
  });

  if (!membership) {
    throw new AppError("Platform operator access required.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }
}

/**
 * Admin API access: TMS integration secret (server-to-server) or platform operator session.
 */
export async function requireAdminAccess(
  request: Request,
): Promise<AdminAuthResult> {
  if (isValidTmsIntegrationSecret(request)) {
    return { via: "integration" };
  }

  const session = await auth();
  const userId = await requireUserId(session?.user?.id);
  await requirePlatformOperator(userId);
  return { via: "session", userId };
}
