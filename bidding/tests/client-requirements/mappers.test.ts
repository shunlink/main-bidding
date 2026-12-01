import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { LoadRequirement } from "@prisma/client";
import Decimal from "decimal.js";

import {
  toClientDetail,
  toVendorDiscoveryFields,
} from "../../src/lib/client-requirements/mappers";

function sampleRow(): LoadRequirement {
  const now = new Date("2026-10-10T08:00:00.000Z");
  return {
    id: "req-1",
    clientCompanyId: "co-1",
    createdByUserId: "user-1",
    status: "PUBLISHED",
    title: "Pune to Chennai",
    originSummary: "Pune",
    destinationSummary: "Chennai",
    routeDetails: {
      pickup: { label: "Pune depot", city: "Pune", pincode: "411001" },
      destination: { label: "Chennai WH", pincode: "600001" },
    },
    timing: {
      pickupAt: "2026-10-15T08:00:00.000Z",
      deliveryBy: "2026-10-16T20:00:00.000Z",
    },
    materialDescription: "Steel coils palletized",
    quantity: new Decimal("24"),
    quantityUnit: "MT",
    vehicleType: "OPEN_BODY",
    vehicleRequirements: "32 ft MXL",
    additionalInstructions: null,
    clientBudgetAmount: new Decimal("72000.50"),
    singleTruck: true,
    pricingPolicyVersionId: "policy-1",
    publishedAt: now,
    cancelledAt: null,
    version: 2,
    createdAt: now,
    updatedAt: now,
  };
}

describe("client requirement mappers", () => {
  it("includes client budget only in client detail projection", () => {
    const row = sampleRow();
    const client = toClientDetail(row, { includeClientBudget: true });
    const clientHidden = toClientDetail(row, { includeClientBudget: false });
    const vendor = toVendorDiscoveryFields(row);

    assert.equal(client.clientBudgetInr, "72000.50");
    assert.equal(clientHidden.clientBudgetInr, undefined);
    assert.equal("clientBudgetInr" in vendor, false);
    assert.equal("clientBudgetAmount" in vendor, false);
  });

  it("preserves decimal budget precision as string", () => {
    const row = sampleRow();
    row.clientBudgetAmount = new Decimal("0.01");
    const client = toClientDetail(row, { includeClientBudget: true });
    assert.equal(client.clientBudgetInr, "0.01");
  });
});
