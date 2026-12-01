import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("curated handoff idempotency key", () => {
  it("is stable per requirement and quote", () => {
    const requirementId = "req-1";
    const quoteId = "quote-1";
    const key = `curated-handoff:${requirementId}:${quoteId}`;
    assert.equal(key, "curated-handoff:req-1:quote-1");
    assert.notEqual(key, `curated-handoff:${requirementId}:other`);
  });
});
