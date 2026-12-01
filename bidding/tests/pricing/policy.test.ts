import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Decimal from "decimal.js";

import {
  CURRENCY_CODE,
  assertOfferMatchesPolicy,
  clientPriceFromVendorOffer,
  clientPriceFromVendorPrice,
  vendorPriceFromClientOffer,
} from "../../src/lib/pricing/policy";

describe("pricing policy", () => {
  const markup = new Decimal("0.10");

  it("computes client price from vendor price with 10% markup", () => {
    const result = clientPriceFromVendorPrice(new Decimal("60000"), markup);
    assert.equal(result.currencyCode, CURRENCY_CODE);
    assert.equal(result.amount.toFixed(2), "66000.00");
  });

  it("computes vendor price from client counteroffer", () => {
    const result = vendorPriceFromClientOffer(new Decimal("66000"), markup);
    assert.equal(result.amount.toFixed(2), "60000.00");
  });

  it("computes client price from vendor counteroffer", () => {
    const result = clientPriceFromVendorOffer(new Decimal("55000"), markup);
    assert.equal(result.amount.toFixed(2), "60500.00");
  });

  it("rounds half-up to two decimal places", () => {
    const result = clientPriceFromVendorPrice(new Decimal("1000.005"), markup);
    assert.equal(result.amount.toFixed(2), "1100.01");
  });

  it("validates paired offer amounts against markup policy", () => {
    assert.doesNotThrow(() =>
      assertOfferMatchesPolicy({
        vendorPrice: new Decimal("60000"),
        clientPrice: new Decimal("66000.00"),
        markupRate: markup,
      }),
    );

    assert.throws(() =>
      assertOfferMatchesPolicy({
        vendorPrice: new Decimal("60000"),
        clientPrice: new Decimal("65000.00"),
        markupRate: markup,
      }),
    );
  });
});
