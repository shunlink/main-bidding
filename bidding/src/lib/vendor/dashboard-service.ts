import type { VendorDashboardSummary } from "@/features/vendor/types";
import { getOnboardingApplication } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";

import { countPublishedRequirementsForVendor } from "./discovery-service";

export async function getVendorDashboardSummary(input: {
  userId: string;
  companyId: string;
}): Promise<VendorDashboardSummary> {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
  });

  const [company, vehicles, drivers, application, publishedLoads] =
    await Promise.all([
      prisma.company.findUniqueOrThrow({
        where: { id: input.companyId },
        select: { status: true },
      }),
      prisma.vehicle.findMany({
        where: { companyId: input.companyId },
        select: { isActive: true },
      }),
      prisma.driver.findMany({
        where: { companyId: input.companyId },
        select: { id: true },
      }),
      getOnboardingApplication({
        companyId: input.companyId,
        kind: "VENDOR",
      }),
      countPublishedRequirementsForVendor(input.companyId),
    ]);

  return {
    fleet: {
      vehicles: vehicles.length,
      activeVehicles: vehicles.filter((row) => row.isActive).length,
      drivers: drivers.length,
    },
    discovery: { publishedLoads },
    onboarding: {
      status: application?.status ?? null,
      companyStatus: company.status,
    },
  };
}
