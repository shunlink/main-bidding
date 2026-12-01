import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { deriveRequirementTitle } from "../../src/features/client-requirements/derive-requirement-title";

describe("deriveRequirementTitle", () => {
  it("combines pickup and drop cities", () => {
    assert.equal(
      deriveRequirementTitle(
        { label: "Plant gate", city: "Pune", state: "Maharashtra" },
        { label: "WH", city: "Chennai", state: "Tamil Nadu" },
      ),
      "Pune → Chennai",
    );
  });

  it("falls back to address label segment when city is missing", () => {
    assert.equal(
      deriveRequirementTitle(
        { label: "Mumbai port, Dock 3" },
        { label: "Delhi ICD, Tughlakabad" },
      ),
      "Mumbai port → Delhi ICD",
    );
  });
});