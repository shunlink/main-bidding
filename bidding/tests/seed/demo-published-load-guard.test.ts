import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shouldUpsertPublishedDemoLoad } from "../../src/lib/seed/demo-published-load-guard";

describe("shouldUpsertPublishedDemoLoad", () => {
  it("allows create when no existing row", () => {
    assert.equal(shouldUpsertPublishedDemoLoad(null), true);
  });

  it("skips when already published", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad({ status: "PUBLISHED", awardedBidId: null }),
      false,
    );
  });

  it("skips when awarded even if status was demoted to published", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad({
        status: "PUBLISHED",
        awardedBidId: "bid-1",
      }),
      false,
    );
  });

  it("skips awarded state", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad({ status: "AWARDED", awardedBidId: "bid-1" }),
      false,
    );
  });

  it("allows upsert from draft", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad({ status: "DRAFT", awardedBidId: null }),
      true,
    );
  });

  it("skips closed without reset flag", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad({ status: "CLOSED", awardedBidId: null }),
      false,
    );
  });

  it("allows draft reset when SEED_RESET_DEMO_LOAD", () => {
    assert.equal(
      shouldUpsertPublishedDemoLoad(
        { status: "DRAFT", awardedBidId: null },
        { resetDemoLoad: true },
      ),
      true,
    );
  });
});
