import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EMPTY_FORM_VALUES } from "../../src/features/client-requirements/constants";
import { validateRequirementForm } from "../../src/features/client-requirements/validation";

const validFill = {
  ...EMPTY_FORM_VALUES,
  pickup: { label: "Plant gate", city: "Pune", state: "MH", pincode: "411001" },
  destination: { label: "Warehouse", city: "Chennai", state: "TN", pincode: "600001" },
  timing: {
    pickupAt: new Date(Date.now() + 86_400_000).toISOString(),
    bidDurationHours: 6,
  },
  materialDescription: "Steel coils palletized",
  quantity: 10,
  quantityUnit: "MT" as const,
  vehicleType: "OPEN_BODY" as const,
  vehicleRequirements: "",
  clientBudgetInr: "85000",
  additionalInstructions: "",
};

describe("validateRequirementForm", () => {
  it("accepts legacy empty title string and derives title", () => {
    const result = validateRequirementForm({ ...validFill, title: "" });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.title, "Pune → Chennai");
    }
  });

  it("accepts form values without a title field", () => {
    const result = validateRequirementForm(validFill);
    assert.equal(result.success, true);
  });

  it("accepts hours and minutes duration on arrange pickup within", () => {
    const result = validateRequirementForm({
      ...validFill,
      timing: { ...validFill.timing, bidDurationHours: 2.5 },
    });
    assert.equal(result.success, true);
  });
});