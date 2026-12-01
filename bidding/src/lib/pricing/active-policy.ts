import type { PricingPolicyVersion } from "@prisma/client";

import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

/**
 * Resolves the active pricing policy as the latest version by `effectiveFrom`
 * that is effective at `asOf` (defaults to now). Future-dated versions are ignored.
 * No per-company policy selection exists yet; platform-wide policy versions apply.
 */
export async function getActivePricingPolicyVersion(
  asOf: Date = new Date(),
): Promise<PricingPolicyVersion> {
  const policy = await prisma.pricingPolicyVersion.findFirst({
    where: { effectiveFrom: { lte: asOf } },
    orderBy: { effectiveFrom: "desc" },
  });

  if (!policy) {
    throw new AppError(
      "No active pricing policy is configured. Contact platform support.",
      {
        statusCode: 503,
        code: "PRICING_POLICY_UNAVAILABLE",
        expose: true,
      },
    );
  }

  return policy;
}
