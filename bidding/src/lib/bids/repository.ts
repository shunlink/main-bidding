import type { LoadRequirement, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

const bidWithRelations = {
  include: {
    vendorCompany: true,
    offers: { orderBy: { sequenceNumber: "asc" as const } },
    acceptance: true,
    loadRequirement: true,
  },
} satisfies Prisma.BidDefaultArgs;

export type BidWithRelations = Prisma.BidGetPayload<typeof bidWithRelations>;

export function requireLoadRequirement<T extends { loadRequirement: LoadRequirement | null }>(
  bid: T,
): LoadRequirement {
  if (!bid.loadRequirement) {
    throw new AppError("Load requirement not found for this bid.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return bid.loadRequirement;
}

export async function getBidForRequirementAndVendor(
  loadRequirementId: string,
  vendorCompanyId: string,
): Promise<BidWithRelations | null> {
  return prisma.bid.findFirst({
    where: { loadRequirementId, vendorCompanyId },
    ...bidWithRelations,
  });
}

export async function getBidByIdForClient(
  bidId: string,
  clientCompanyId: string,
): Promise<BidWithRelations | null> {
  return prisma.bid.findFirst({
    where: {
      id: bidId,
      loadRequirement: { clientCompanyId },
    },
    ...bidWithRelations,
  });
}

export async function getBidByIdForVendor(
  bidId: string,
  vendorCompanyId: string,
): Promise<BidWithRelations | null> {
  return prisma.bid.findFirst({
    where: { id: bidId, vendorCompanyId },
    ...bidWithRelations,
  });
}

export function latestOffer(bid: BidWithRelations) {
  return bid.offers[bid.offers.length - 1] ?? null;
}

export function requireLatestOffer(bid: BidWithRelations) {
  const offer = latestOffer(bid);
  if (!offer) {
    throw new AppError("Bid has no offers.", {
      statusCode: 500,
      code: "BID_OFFER_MISSING",
      expose: false,
    });
  }
  return offer;
}

export async function countActiveVendorVehicles(companyId: string): Promise<number> {
  return prisma.vehicle.count({
    where: { companyId, isActive: true },
  });
}
