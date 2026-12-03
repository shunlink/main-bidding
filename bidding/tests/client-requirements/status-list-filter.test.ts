import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { matchesPickupDateWindow } from "@/features/client-requirements/list-utils";
import { parseListQuery } from "@/lib/client-requirements/validation-server";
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

describe("pickup date window filter", () => {
  it("matches requirements inside inclusive pickupFrom..pickupTo range", () => {
    assert.equal(
      matchesPickupDateWindow("2026-12-10T09:30:00.000Z", "2026-12-09", "2026-12-10"),
      true,
    );
    assert.equal(
      matchesPickupDateWindow("2026-12-10T23:59:59.000Z", "2026-12-10", "2026-12-10"),
      true,
    );
    assert.equal(
      matchesPickupDateWindow("2026-12-11T00:00:00.000Z", "2026-12-09", "2026-12-10"),
      false,
    );
    assert.equal(
      matchesPickupDateWindow("2026-12-08T23:59:59.000Z", "2026-12-09", undefined),
      false,
    );
  });

  it("parses optional pickupFrom and pickupTo query params", () => {
    const parsed = parseListQuery(
      new URLSearchParams("status=ALL&vehicleType=ALL&pickupFrom=2026-12-01&pickupTo=2026-12-15"),
    );
    assert.equal(parsed.pickupFrom, "2026-12-01");
    assert.equal(parsed.pickupTo, "2026-12-15");
  });
});