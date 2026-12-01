import type { RequirementPricingSnapshot } from "@prisma/client";
import Decimal from "decimal.js";

import { prisma } from "@/lib/db";
import {
  clientPriceFromVendorPrice,
  parseMoneyAmount,
  vendorPriceFromClientOffer,
} from "@/lib/pricing/policy";
import { AppError } from "@/lib/security/errors";

import { getBiddingConfig } from "./config";

export type FrozenPricingContext = {
  snapshot: RequirementPricingSnapshot;
  markupRate: Decimal;
  pricingPolicyVersionId: string;
};

export async function loadFrozenPricingForRequirement(
  loadRequirementId: string,
): Promise<FrozenPricingContext> {
  const snapshot = await prisma.requirementPricingSnapshot.findUnique({
    where: { loadRequirementId },
  });

  if (!snapshot) {
    throw new AppError(
      "Pricing snapshot is missing for this requirement.",
      {
        statusCode: 500,
        code: "PRICING_SNAPSHOT_MISSING",
        expose: false,
      },
    );
  }

  const markupRate = new Decimal(snapshot.markupRate.toString());
  return {
    snapshot,
    markupRate,
    pricingPolicyVersionId: snapshot.pricingPolicyVersionId,
  };
}

export function parseAndValidateVendorFreightPrice(raw: string): Decimal {
  const amount = parseMoneyAmount(raw);
  if (amount.isZero()) {
    throw new AppError("Freight price must be greater than zero.", {
      statusCode: 422,
      code: "INVALID_AMOUNT",
      expose: true,
    });
  }
  const max = new Decimal(getBiddingConfig().BIDDING_MAX_VENDOR_PRICE_INR);
  if (amount.gt(max)) {
    throw new AppError("Freight price exceeds the allowed maximum.", {
      statusCode: 422,
      code: "AMOUNT_TOO_LARGE",
      expose: true,
    });
  }
  return amount;
}

export function parseAndValidateClientFreightPrice(raw: string): Decimal {
  const amount = parseMoneyAmount(raw);
  if (amount.isZero()) {
    throw new AppError("Offer price must be greater than zero.", {
      statusCode: 422,
      code: "INVALID_AMOUNT",
      expose: true,
    });
  }
  const max = new Decimal(getBiddingConfig().BIDDING_MAX_VENDOR_PRICE_INR);
  if (amount.gt(max)) {
    throw new AppError("Offer price exceeds the allowed maximum.", {
      statusCode: 422,
      code: "AMOUNT_TOO_LARGE",
      expose: true,
    });
  }
  return amount;
}

export function buildVendorOfferAmounts(
  vendorPrice: Decimal,
  pricing: FrozenPricingContext,
) {
  const clientPrice = clientPriceFromVendorPrice(
    vendorPrice,
    pricing.markupRate,
  ).amount;
  return {
    vendorPriceAmount: vendorPrice,
    clientPriceAmount: clientPrice,
    pricingPolicyVersionId: pricing.pricingPolicyVersionId,
    currencyCode: pricing.snapshot.currencyCode,
  };
}

export function buildClientCounterAmounts(
  clientPrice: Decimal,
  pricing: FrozenPricingContext,
) {
  const vendorPrice = vendorPriceFromClientOffer(
    clientPrice,
    pricing.markupRate,
  ).amount;
  return {
    vendorPriceAmount: vendorPrice,
    clientPriceAmount: clientPrice,
    pricingPolicyVersionId: pricing.pricingPolicyVersionId,
    currencyCode: pricing.snapshot.currencyCode,
  };
}
