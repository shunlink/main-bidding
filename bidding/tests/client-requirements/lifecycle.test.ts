import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  assertEditableDraft,
  isRequirementOpenForBidding,
  nextStatusForAction,
} from "../../src/lib/client-requirements/lifecycle";
import { AppError } from "../../src/lib/security/errors";

describe("load requirement lifecycle", () => {
  it("allows draft to publish or cancel", () => {
    assert.equal(nextStatusForAction("DRAFT", "publish"), "PUBLISHED");
    assert.equal(nextStatusForAction("DRAFT", "cancel"), "CANCELLED");
  });

  it("follows broker reverse-auction path", () => {
    assert.equal(
      nextStatusForAction("PUBLISHED", "start_auction"),
      "AUCTION_LIVE",
    );
    assert.equal(
      nextStatusForAction("AUCTION_LIVE", "close_auction"),
      "AUCTION_CLOSED",
    );
    assert.equal(
      nextStatusForAction("AUCTION_CLOSED", "finalize_curation"),
      "CURATED",
    );
    assert.equal(nextStatusForAction("CURATED", "award"), "AWARDED");
    assert.equal(
      nextStatusForAction("AWARDED", "create_indent"),
      "INDENT_CREATED",
    );
    assert.equal(nextStatusForAction("INDENT_CREATED", "close"), "CLOSED");
  });

  it("rejects publish from published state", () => {
    assert.throws(
      () => nextStatusForAction("PUBLISHED", "publish"),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 409,
    );
  });

  it("allows only drafts to be edited", () => {
    assertEditableDraft("DRAFT");
    assert.throws(
      () => assertEditableDraft("PUBLISHED"),
      (error: unknown) =>
        error instanceof AppError && error.code === "NOT_EDITABLE",
    );
  });

  it("opens bidding only during live auction", () => {
    assert.equal(isRequirementOpenForBidding("AUCTION_LIVE"), true);
    assert.equal(isRequirementOpenForBidding("PUBLISHED"), false);
    assert.equal(isRequirementOpenForBidding("CURATED"), false);
  });
});
