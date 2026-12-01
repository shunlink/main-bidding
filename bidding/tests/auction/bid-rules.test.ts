import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Decimal from "decimal.js";

import { assertBidBeatsCurrentLowest } from "../../src/lib/auction/auction-update";
import { MIN_BID_DECREMENT_INR } from "../../src/lib/auction/constants";
import { AppError } from "../../src/lib/security/errors";

describe("reverse auction bid rules", () => {
  it("allows first bid when no current lowest", () => {
    assertBidBeatsCurrentLowest({
      bidAmount: new Decimal("50000"),
      currentLowestPrice: null,
      minDecrementInr: MIN_BID_DECREMENT_INR,
    });
  });

  it("requires at least 100 INR below current lowest", () => {
    assert.throws(
      () =>
        assertBidBeatsCurrentLowest({
          bidAmount: new Decimal("9901"),
          currentLowestPrice: new Decimal("10000"),
          minDecrementInr: MIN_BID_DECREMENT_INR,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "BID_NOT_LOW_ENOUGH",
    );

    assertBidBeatsCurrentLowest({
      bidAmount: new Decimal("9900"),
      currentLowestPrice: new Decimal("10000"),
      minDecrementInr: MIN_BID_DECREMENT_INR,
    });
  });
});
