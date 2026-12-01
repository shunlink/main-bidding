import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isEditableOnboardingStatus } from "../../src/lib/authorization/onboarding";

describe("onboarding authorization helpers", () => {
  it("allows edits only in draft-like statuses", () => {
    assert.equal(isEditableOnboardingStatus("DRAFT"), true);
    assert.equal(isEditableOnboardingStatus("ADDITIONAL_INFO_REQUESTED"), true);
    assert.equal(isEditableOnboardingStatus("REJECTED"), true);
    assert.equal(isEditableOnboardingStatus("SUBMITTED"), false);
    assert.equal(isEditableOnboardingStatus("APPROVED"), false);
  });
});
