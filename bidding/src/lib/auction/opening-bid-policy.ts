import Decimal from "decimal.js";

import { getOpeningBidMarginRate } from "@/lib/auction/house-vendor";

/** Maximum opening bid: client budget minus platform margin (e.g. 5%). */
export function openingBidCapInr(
  clientBudgetAmount: Decimal | { toString(): string },
  marginRate = getOpeningBidMarginRate(),
): Decimal {
  const budget = new Decimal(clientBudgetAmount.toString());
  const cap = budget.times(new Decimal(1).minus(marginRate));
  return cap.toDecimalPlaces(2, Decimal.ROUND_DOWN);
}

export function isOpeningBidAmountValid(input: {
  bidAmount: Decimal;
  clientBudgetAmount: Decimal | null;
}): { ok: true; cap: Decimal } | { ok: false; reason: "NO_BUDGET" | "ABOVE_CAP" } {
  if (!input.clientBudgetAmount) {
    return { ok: false, reason: "NO_BUDGET" };
  }
  const cap = openingBidCapInr(input.clientBudgetAmount);
  if (input.bidAmount.greaterThan(cap)) {
    return { ok: false, reason: "ABOVE_CAP" };
  }
  return { ok: true, cap };
}