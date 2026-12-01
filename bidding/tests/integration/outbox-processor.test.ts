import assert from "node:assert/strict";
import { after, before, describe, it, mock } from "node:test";

import { resetTmsIntegrationCacheForTests } from "../../src/lib/env";

describe("outbox processor TMS HTTP", () => {
  before(() => {
    process.env.TMS_INTEGRATION_BASE_URL = "http://tms.test";
    process.env.BIDDING_TMS_INTEGRATION_SECRET =
      "test-integration-secret-with-32-chars-min";
    resetTmsIntegrationCacheForTests();
  });

  after(() => {
    delete process.env.TMS_INTEGRATION_BASE_URL;
    delete process.env.BIDDING_TMS_INTEGRATION_SECRET;
    resetTmsIntegrationCacheForTests();
    mock.restoreAll();
  });

  it("treats 404 CLIENT_NOT_LINKED as retryable from HTTP client", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = mock.fn(async () => {
      return new Response(
        JSON.stringify({ error: "Client not linked", code: "CLIENT_NOT_LINKED" }),
        { status: 404 },
      );
    }) as typeof fetch;

    const { postAwardHandoff } = await import("../../src/lib/integration/tms-http-client");
    const result = await postAwardHandoff({
      idempotencyKey: "k1",
      loadRequirementId: "lr1",
      bidId: "b1",
      clientBiddingCompanyId: "c1",
      vendorBiddingCompanyId: "v1",
      clientPriceInr: 100,
      vendorPriceInr: 80,
      lane: { from: {}, to: {} },
      cargo: { vehicleTypeCode: "TRUCK_17FT" },
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.retryable, true);
      assert.equal(result.error.code, "CLIENT_NOT_LINKED");
    }

    globalThis.fetch = originalFetch;
  });

  it("returns not configured when integration env is missing", async () => {
    delete process.env.TMS_INTEGRATION_BASE_URL;
    delete process.env.BIDDING_TMS_INTEGRATION_SECRET;
    resetTmsIntegrationCacheForTests();
    const { getTmsIntegrationConfig } = await import("../../src/lib/env");
    assert.equal(getTmsIntegrationConfig(), null);
    const { processOutboxBatch } = await import(
      "../../src/lib/integration/outbox-processor"
    );
    const result = await processOutboxBatch();
    assert.equal(result.processed, 0);
    assert.equal(result.errors[0]?.message, "TMS integration is not configured");
    process.env.TMS_INTEGRATION_BASE_URL = "http://tms.test";
    process.env.BIDDING_TMS_INTEGRATION_SECRET =
      "test-integration-secret-with-32-chars-min";
    resetTmsIntegrationCacheForTests();
  });
});
