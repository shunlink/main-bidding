import Decimal from "decimal.js";

import {
  getOpeningBidMarginRate,
  isHouseVendorCompany,
} from "@/lib/auction/house-vendor";
import { openingBidCapInr } from "@/lib/auction/opening-bid-policy";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

export type VendorOpeningBidHintResult = {
  auctionId: string;
  clientBudgetInr: number;
  suggestedMaxBidInr: number;
  marginRate: number;
};

export async function getVendorOpeningBidHint(input: {
  userId: string;
  auctionId: string;
  vendorCompanyId: string;
}): Promise<VendorOpeningBidHintResult> {
  if (!isHouseVendorCompany(input.vendorCompanyId)) {
    throw new AppError("Not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.vendorCompanyId,
    kind: "VENDOR",
  });

  const auction = await prisma.auction.findUnique({
    where: { id: input.auctionId.trim() },
    include: {
      loadRequirement: {
        select: { clientBudgetAmount: true },
      },
    },
  });

  if (!auction || auction.vendorsUnlockedAt != null) {
    throw new AppError("Opening bid guidance is not available for this auction.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  const budget = auction.loadRequirement?.clientBudgetAmount;
  if (!budget) {
    throw new AppError("Client budget is required for this auction.", {
      statusCode: 422,
      code: "CLIENT_BUDGET_REQUIRED",
      expose: true,
    });
  }

  const marginRate = getOpeningBidMarginRate();
  const cap = openingBidCapInr(budget, marginRate);
  const clientBudgetInr = new Decimal(budget.toString()).toNumber();

  return {
    auctionId: auction.id,
    clientBudgetInr,
    suggestedMaxBidInr: cap.toNumber(),
    marginRate,
  };
}