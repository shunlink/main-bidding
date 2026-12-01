/**
 * ShunLink house vendor — places opening bid before other vendors see the auction.
 */

import { AppError } from "@/lib/security/errors";

export function getHouseVendorCompanyId(): string | null {
  const raw = process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID?.trim();
  return raw && raw.length > 0 ? raw : null;
}

export function isHouseVendorCompany(companyId: string): boolean {
  const houseId = getHouseVendorCompanyId();
  if (!houseId) {
    return false;
  }
  return companyId === houseId;
}

export const HOUSE_VENDOR_CURATION_MESSAGE =
  "This is a dummy vendor and cannot be added to client quotes.";

export function assertVendorEligibleForClientCuration(vendorCompanyId: string): void {
  if (isHouseVendorCompany(vendorCompanyId)) {
    throw new AppError(HOUSE_VENDOR_CURATION_MESSAGE, {
      statusCode: 422,
      code: "HOUSE_VENDOR_NOT_CURATABLE",
      expose: true,
    });
  }
}

export function getOpeningBidMarginRate(): number {
  const raw = process.env.BIDDING_OPENING_BID_MARGIN_RATE?.trim();
  if (!raw) {
    return 0.05;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed >= 1) {
    return 0.05;
  }
  return parsed;
}