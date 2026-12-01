import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isAuctionAcceptingBids,
  nextAuctionStatusForAction,
} from "../../src/lib/auction/lifecycle";
import { AppError } from "../../src/lib/security/errors";

describe("auction lifecycle", () => {
  it("closes a live auction", () => {
    assert.equal(nextAuctionStatusForAction("LIVE", "close"), "CLOSED");
  });

  it("rejects close on already closed auction", () => {
    assert.throws(
      () => nextAuctionStatusForAction("CLOSED", "close"),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 409,
    );
  });

  it("accepts bids only while live", () => {
    assert.equal(isAuctionAcceptingBids("LIVE"), true);
    assert.equal(isAuctionAcceptingBids("CLOSED"), false);
  });
});
