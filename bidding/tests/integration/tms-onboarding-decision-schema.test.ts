import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { tmsOnboardingDecisionBodySchema } from "../../src/lib/integration/tms-schemas";

describe("tmsOnboardingDecisionBodySchema", () => {
  it("accepts APPROVED decisions from TMS", () => {
    const parsed = tmsOnboardingDecisionBodySchema.safeParse({
      biddingApplicationId: "app_123",
      status: "APPROVED",
      remarks: "Verified in TMS queue",
    });
    assert.equal(parsed.success, true);
  });

  it("rejects unknown status values", () => {
    const parsed = tmsOnboardingDecisionBodySchema.safeParse({
      biddingApplicationId: "app_123",
      status: "SUBMITTED",
    });
    assert.equal(parsed.success, false);
  });
});
