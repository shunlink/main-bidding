import { prisma } from "@/lib/db";

import { getHouseVendorCompanyId } from "@/lib/auction/house-vendor";

export function getHouseVendorUserIdOverride(): string | null {
  const raw = process.env.BIDDING_HOUSE_VENDOR_USER_ID?.trim();
  return raw && raw.length > 0 ? raw : null;
}

/** Default on when house company is configured; set BIDDING_AUTO_OPENING_BID=false to disable. */
export function isAutoOpeningBidEnabled(): boolean {
  const raw = process.env.BIDDING_AUTO_OPENING_BID?.trim().toLowerCase();
  if (raw === "false" || raw === "0" || raw === "no") {
    return false;
  }
  if (raw === "true" || raw === "1" || raw === "yes") {
    return getHouseVendorCompanyId() != null;
  }
  return getHouseVendorCompanyId() != null;
}

export async function resolveHouseVendorBidActor(
  houseCompanyId: string,
): Promise<{ userId: string } | null> {
  const overrideUserId = getHouseVendorUserIdOverride();
  if (overrideUserId) {
    const membership = await prisma.platformMembership.findFirst({
      where: {
        userId: overrideUserId,
        companyId: houseCompanyId,
        kind: "VENDOR",
        isActive: true,
      },
      select: { userId: true },
    });
    return membership ? { userId: membership.userId } : null;
  }

  const membership = await prisma.platformMembership.findFirst({
    where: {
      companyId: houseCompanyId,
      kind: "VENDOR",
      role: "COMPANY_ADMIN",
      isActive: true,
    },
    orderBy: { createdAt: "asc" },
    select: { userId: true },
  });

  return membership ? { userId: membership.userId } : null;
}