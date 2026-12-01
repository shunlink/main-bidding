import { assertCanSubmitBid } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { publishNewEmptyVehicle } from "@/lib/empty-vehicles/events";
import { toPublicEmptyVehicle } from "@/lib/empty-vehicles/mappers";
import type { PublicEmptyVehicle } from "@/lib/empty-vehicles/types";
import { emptyVehicleBodySchema } from "@/lib/empty-vehicles/validation";

const PUBLIC_LIST_LIMIT = 20;

async function requireApprovedVendor(input: {
  userId: string;
  companyId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
  });
  await assertCanSubmitBid({
    userId: input.userId,
    companyId: input.companyId,
  });
}

export async function submitEmptyVehiclePosting(input: {
  userId: string;
  body: unknown;
}): Promise<PublicEmptyVehicle> {
  const parsed = emptyVehicleBodySchema.parse(input.body);
  await requireApprovedVendor({
    userId: input.userId,
    companyId: parsed.vendorCompanyId,
  });

  const row = await prisma.emptyVehiclePosting.create({
    data: {
      vendorCompanyId: parsed.vendorCompanyId,
      currentLocation: parsed.currentLocation,
      preferredDestination: parsed.preferredDestination ?? null,
      vehicleType: parsed.vehicleType,
      availableDate: new Date(parsed.availableDate),
    },
    include: {
      vendor: {
        select: {
          legalName: true,
          tradeName: true,
          city: true,
          state: true,
        },
      },
    },
  });

  const publicVehicle = toPublicEmptyVehicle(row, row.vendor);
  publishNewEmptyVehicle(publicVehicle);
  return publicVehicle;
}

export async function listPublicEmptyVehicles(): Promise<PublicEmptyVehicle[]> {
  const rows = await prisma.emptyVehiclePosting.findMany({
    take: PUBLIC_LIST_LIMIT,
    orderBy: { createdAt: "desc" },
    include: {
      vendor: {
        select: {
          legalName: true,
          tradeName: true,
          city: true,
          state: true,
        },
      },
    },
  });

  return rows.map((row) => toPublicEmptyVehicle(row, row.vendor));
}
