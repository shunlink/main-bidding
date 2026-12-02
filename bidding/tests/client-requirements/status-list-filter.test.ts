import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  requirementMatchesStatusFilter,
  requirementStatusesForFilter,
} from "@/features/client-requirements/status-list-filter";

describe("status-list-filter", () => {
  it("groups Live tab statuses", () => {
    assert.deepEqual(requirementStatusesForFilter("PUBLISHED"), [
      "PUBLISHED",
      "AUCTION_LIVE",
    ]);
    assert.equal(requirementMatchesStatusFilter("AUCTION_LIVE", "PUBLISHED"), true);
    assert.equal(requirementMatchesStatusFilter("DRAFT", "PUBLISHED"), false);
  });

  it("groups Rates Ready tab statuses", () => {
    assert.deepEqual(requirementStatusesForFilter("CURATED"), [
      "CURATED",
      "AUCTION_CLOSED",
    ]);
    assert.equal(requirementMatchesStatusFilter("AUCTION_CLOSED", "CURATED"), true);
  });
});