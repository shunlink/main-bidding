import type { Prisma, RequirementVehicleType } from "@prisma/client";

import type {
  VendorDiscoveryListQuery,
  VendorDiscoveryListResult,
  VendorRequirementDetail,
  VendorRequirementListItem,
} from "@/features/vendor/types";
import {
  formatVendorRouteLabel,
  toVendorDiscoveryFields,
} from "@/lib/client-requirements/mappers";
import { assertCanSubmitBid } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import { closeDueAuctions } from "@/lib/auction/close-due-auctions";
import { isHouseVendorCompany } from "@/lib/auction/house-vendor";

import { fleetVehicleTypesForMatching } from "./fleet-service";

function vendorVisibleAuctionFilter(companyId: string) {
  if (isHouseVendorCompany(companyId)) {
    return { isNot: null } as const;
  }
  return {
    vendorsUnlockedAt: { not: null },
  } as const;
}

function toListItem(
  row: Parameters<typeof toVendorDiscoveryFields>[0],
): VendorRequirementListItem {
  const vendor = toVendorDiscoveryFields(row);
  return {
    id: vendor.id,
    title: vendor.title,
    routeSummary: vendor.routeSummary,
    routeLabel: formatVendorRouteLabel(vendor.routeSummary, vendor.pickup, vendor.destination),
    materialDescription: vendor.materialDescription,
    vehicleType: vendor.vehicleType as VendorRequirementListItem["vehicleType"],
    quantity: vendor.quantity,
    quantityUnit: vendor.quantityUnit,
    pickupAt: vendor.timing.pickupAt,
    publishedAt: vendor.publishedAt,
  };
}

function toDetail(
  row: Parameters<typeof toVendorDiscoveryFields>[0],
): VendorRequirementDetail {
  const vendor = toVendorDiscoveryFields(row);
  return {
    ...toListItem(row),
    pickup: vendor.pickup,
    destination: vendor.destination,
    timing: vendor.timing,
    materialDescription: vendor.materialDescription,
    vehicleRequirements: vendor.vehicleRequirements,
    additionalInstructions: vendor.additionalInstructions,
    singleTruck: vendor.singleTruck,
    auctionId: null,
    auctionCurrentLowestPrice: null,
  };
}

async function requireApprovedVendorDiscovery(input: {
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

async function buildDiscoveryWhere(
  companyId: string,
  query: VendorDiscoveryListQuery,
): Promise<Prisma.LoadRequirementWhereInput> {
  const search = query.search.trim();
  const where: Prisma.LoadRequirementWhereInput = {
    status: "AUCTION_LIVE",
    auction: vendorVisibleAuctionFilter(companyId),
    ...(query.vehicleType !== "ALL"
      ? { vehicleType: query.vehicleType as RequirementVehicleType }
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

  if (query.matchMyFleet) {
    const fleet = await prisma.vehicle.findMany({
      where: { companyId, isActive: true },
      select: { vehicleType: true, isActive: true },
    });
    const types = fleetVehicleTypesForMatching(fleet);
    if (types.length === 0) {
      return { id: { in: [] } };
    }
    where.vehicleType = { in: types };
  }

  return where;
}

export async function listPublishedRequirementsForVendor(input: {
  userId: string;
  companyId: string;
  query: VendorDiscoveryListQuery;
}): Promise<VendorDiscoveryListResult> {
  await requireApprovedVendorDiscovery(input);
  await closeDueAuctions({ limit: 20 });

  const where = await buildDiscoveryWhere(input.companyId, input.query);

  const orderBy: Prisma.LoadRequirementOrderByWithRelationInput =
    input.query.sortBy === "publishedAt"
      ? { publishedAt: input.query.sortDir }
      : { publishedAt: "desc" };

  const [total, rows] = await prisma.$transaction([
    prisma.loadRequirement.count({ where }),
    prisma.loadRequirement.findMany({
      where,
      orderBy,
      skip: (input.query.page - 1) * input.query.pageSize,
      take: input.query.pageSize,
      include: {
        auction: { select: { scheduledCloseAt: true } },
      },
    }),
  ]);

  let items = rows.map((row) => ({
    ...toListItem(row),
    auctionScheduledCloseAt: row.auction?.scheduledCloseAt?.toISOString() ?? null,
  }));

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

export async function getPublishedRequirementForVendor(input: {
  userId: string;
  companyId: string;
  requirementId: string;
}): Promise<VendorRequirementDetail> {
  await requireApprovedVendorDiscovery(input);
  await closeDueAuctions({ limit: 20 });

  const house = isHouseVendorCompany(input.companyId);
  const row = await prisma.loadRequirement.findFirst({
    where: {
      id: input.requirementId,
      status: "AUCTION_LIVE",
      auction: house
        ? { isNot: null }
        : { vendorsUnlockedAt: { not: null } },
    },
    include: {
      auction: {
        select: {
          id: true,
          currentLowestPrice: true,
          vendorsUnlockedAt: true,
          scheduledCloseAt: true,
          status: true,
        },
      },
    },
  });

  if (!row) {
    throw new AppError("Requirement not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const detail: VendorRequirementDetail = {
    ...toDetail(row),
    auctionId: row.auction?.id ?? null,
    auctionCurrentLowestPrice: row.auction?.currentLowestPrice
      ? Number(row.auction.currentLowestPrice.toString())
      : null,
    auctionOpeningPhase:
      house && row.auction != null && row.auction.vendorsUnlockedAt == null,
    auctionScheduledCloseAt: row.auction?.scheduledCloseAt?.toISOString() ?? null,
  };
  assertVendorSafePayload(detail);
  return detail;
}

/** Guard against accidental leakage of confidential fields in vendor DTOs. */
export function assertVendorSafePayload(payload: Record<string, unknown>) {
  const forbidden = [
    "clientBudgetInr",
    "clientBudgetAmount",
    "pricingPolicyVersionId",
    "markupRate",
    "pricingSnapshot",
    "bids",
    "offers",
  ];
  for (const key of forbidden) {
    if (key in payload && payload[key] !== undefined) {
      throw new AppError("Internal error serializing vendor response.", {
        statusCode: 500,
        code: "SERIALIZATION_LEAK",
        expose: false,
      });
    }
  }
}

export async function countPublishedRequirements(): Promise<number> {
  return prisma.loadRequirement.count({
    where: {
      status: "AUCTION_LIVE",
      auction: { vendorsUnlockedAt: { not: null } },
    },
  });
}

/** Loads visible on this vendor's board (house vendor includes pre-opening auctions). */
export async function countPublishedRequirementsForVendor(
  companyId: string,
): Promise<number> {
  return prisma.loadRequirement.count({
    where: {
      status: "AUCTION_LIVE",
      auction: vendorVisibleAuctionFilter(companyId),
    },
  });
}
