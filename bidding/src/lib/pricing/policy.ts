import Decimal from "decimal.js";

/** INR amounts are stored and calculated to 2 decimal places (paise precision). */
export const CURRENCY_CODE = "INR" as const;
export const MONEY_DECIMAL_PLACES = 2;

/** Markup rates use 6 decimal places in storage; calculations use full precision until final rounding. */
export const MARKUP_RATE_DECIMAL_PLACES = 6;

export type MarginMode = "PERCENTAGE_MARKUP";

export type PricingPolicySnapshot = {
  marginMode: MarginMode;
  markupRate: Decimal;
  currencyCode: typeof CURRENCY_CODE;
};

export type MoneyAmount = {
  amount: Decimal;
  currencyCode: typeof CURRENCY_CODE;
};

const moneyRounding = Decimal.ROUND_HALF_UP;

export function parseMarkupRate(value: string | number | Decimal): Decimal {
  const rate = value instanceof Decimal ? value : new Decimal(value);
  if (!rate.isFinite() || rate.isNegative()) {
    throw new Error("Markup rate must be a non-negative finite number");
  }
  return rate;
}

export function parseMoneyAmount(value: string | number | Decimal): Decimal {
  const amount = value instanceof Decimal ? value : new Decimal(value);
  if (!amount.isFinite() || amount.isNegative()) {
    throw new Error("Money amount must be a non-negative finite number");
  }
  return amount;
}

export function roundMoney(amount: Decimal): Decimal {
  return amount.toDecimalPlaces(MONEY_DECIMAL_PLACES, moneyRounding);
}

export function roundMarkupRate(rate: Decimal): Decimal {
  return rate.toDecimalPlaces(MARKUP_RATE_DECIMAL_PLACES, moneyRounding);
}

/** client price = vendor price × (1 + markup rate) */
export function clientPriceFromVendorPrice(
  vendorPrice: Decimal,
  markupRate: Decimal,
): MoneyAmount {
  const client = roundMoney(vendorPrice.mul(markupRate.plus(1)));
  return { amount: client, currencyCode: CURRENCY_CODE };
}

/** vendor price = client offer ÷ (1 + markup rate) */
export function vendorPriceFromClientOffer(
  clientOffer: Decimal,
  markupRate: Decimal,
): MoneyAmount {
  const divisor = markupRate.plus(1);
  if (divisor.isZero()) {
    throw new Error("Invalid markup rate: divisor cannot be zero");
  }
  const vendor = roundMoney(clientOffer.div(divisor));
  return { amount: vendor, currencyCode: CURRENCY_CODE };
}

/** Vendor counteroffer: derive client price from vendor offer. */
export function clientPriceFromVendorOffer(
  vendorOffer: Decimal,
  markupRate: Decimal,
): MoneyAmount {
  return clientPriceFromVendorPrice(vendorOffer, markupRate);
}

export function assertOfferMatchesPolicy(input: {
  vendorPrice: Decimal;
  clientPrice: Decimal;
  markupRate: Decimal;
}): void {
  const expected = clientPriceFromVendorPrice(input.vendorPrice, input.markupRate);
  if (!expected.amount.equals(input.clientPrice)) {
    throw new Error(
      `Offer amounts do not match pricing policy (expected client ${expected.amount.toFixed(MONEY_DECIMAL_PLACES)})`,
    );
  }
}
