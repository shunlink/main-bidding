import assert from "node:assert/strict";
import { after, before, describe, it, mock } from "node:test";
import { PrismaClient } from "@prisma/client";

import { resetTmsIntegrationCacheForTests } from "../../src/lib/env";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

const routeDetails = {
  pickup: {
    label: "Plant",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
  },
  destination: {
    label: "Port",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600001",
  },
};

const timing = {
  pickupAt: "2026-12-01T08:00:00.000Z",
  deliveryBy: "2026-12-02T20:00:00.000Z",
};

describeWithDb("outbox processor database", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();

  before(async () => {
    process.env.TMS_INTEGRATION_BASE_URL = "http://tms.test";
    process.env.BIDDING_TMS_INTEGRATION_SECRET =
      "test-integration-secret-with-32-chars-min";
    process.env.OUTBOX_PROCESSING_LEASE_MS = "1000";
    process.env.OUTBOX_MAX_RETRIES = "5";
    resetTmsIntegrationCacheForTests();
    await prisma.$connect();
  });

  after(async () => {
    delete process.env.OUTBOX_PROCESSING_LEASE_MS;
    delete process.env.OUTBOX_MAX_RETRIES;
    delete process.env.TMS_INTEGRATION_BASE_URL;
    delete process.env.BIDDING_TMS_INTEGRATION_SECRET;
    resetTmsIntegrationCacheForTests();
    mock.restoreAll();
    await prisma.$disconnect();
  });

  it("reclaims stale PROCESSING and marks failed when TripLink is missing", async () => {
    const event = await prisma.outboxEvent.create({
      data: {
        aggregateType: "LoadRequirement",
        aggregateId: `lr-${suffix}`,
        eventType: "TMS_INDENT_HANDOFF_REQUESTED",
        status: "PROCESSING",
        processingStartedAt: new Date(Date.now() - 60_000),
        payload: {
          loadRequirementId: `lr-${suffix}`,
          bidId: `bid-${suffix}`,
          idempotencyKey: `tms-handoff:lr-${suffix}:bid-${suffix}`,
        },
      },
    });

    const { processOutboxBatch } = await import(
      "../../src/lib/integration/outbox-processor"
    );

    await processOutboxBatch();

    const fresh = await prisma.outboxEvent.findUnique({ where: { id: event.id } });
    assert.equal(fresh?.status, "FAILED");

    await prisma.outboxEvent.delete({ where: { id: event.id } });
  });

  it("completes outbox when TripLink handoff already SUCCEEDED without TMS call", async () => {
    const requirementId = `lr-succ-${suffix}`;
    const bidId = `bid-succ-${suffix}`;
    const idempotencyKey = `tms-handoff:${requirementId}:${bidId}`;

    const client = await prisma.company.create({
      data: {
        legalName: `Client succ ${suffix}`,
        contactEmail: `c-succ-${suffix}@example.com`,
      },
    });
    const vendor = await prisma.company.create({
      data: {
        legalName: `Vendor succ ${suffix}`,
        contactEmail: `v-succ-${suffix}@example.com`,
      },
    });
    const user = await prisma.user.create({
      data: { email: `u-succ-${suffix}@example.com`, passwordHash: "x" },
    });
    const policy = await prisma.pricingPolicyVersion.create({
      data: { versionLabel: `p-succ-${suffix}`, markupRate: "0.1" },
    });
    const requirement = await prisma.loadRequirement.create({
      data: {
        id: requirementId,
        clientCompanyId: client.id,
        createdByUserId: user.id,
        status: "AWARDED",
        pricingPolicyVersionId: policy.id,
        title: "Succ test",
        originSummary: "A",
        destinationSummary: "B",
        routeDetails,
        timing,
        materialDescription: "x",
        quantity: 1,
        quantityUnit: "MT",
        vehicleType: "OPEN_BODY",
        vehicleRequirements: "32 ft",
      },
    });
    const bid = await prisma.bid.create({
      data: {
        id: bidId,
        loadRequirementId: requirement.id,
        vendorCompanyId: vendor.id,
        status: "ACCEPTED",
      },
    });
    const offer = await prisma.bidOffer.create({
      data: {
        bidId: bid.id,
        sequenceNumber: 1,
        side: "VENDOR",
        vendorPriceAmount: 80,
        clientPriceAmount: 100,
        currencyCode: "INR",
        pricingPolicyVersionId: policy.id,
        createdByUserId: user.id,
      },
    });
    const acceptance = await prisma.bidAcceptance.create({
      data: {
        bidId: bid.id,
        acceptedOfferId: offer.id,
        acceptedByUserId: user.id,
      },
    });

    await prisma.tripLink.create({
      data: {
        loadRequirementId: requirement.id,
        bidId: bid.id,
        bidAcceptanceId: acceptance.id,
        idempotencyKey,
        handoffStatus: "SUCCEEDED",
        tmsIndentId: "indent-test-1",
        tmsIndentRef: "IND-TEST-1",
      },
    });

    const event = await prisma.outboxEvent.create({
      data: {
        aggregateType: "LoadRequirement",
        aggregateId: requirementId,
        eventType: "TMS_INDENT_HANDOFF_REQUESTED",
        status: "PENDING",
        payload: { loadRequirementId: requirementId, bidId, idempotencyKey },
      },
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = mock.fn(async () => {
      throw new Error("TMS should not be called");
    }) as typeof fetch;

    const { processOutboxBatch } = await import(
      "../../src/lib/integration/outbox-processor"
    );
    const result = await processOutboxBatch();
    assert.ok(result.completed >= 1);

    const fresh = await prisma.outboxEvent.findUnique({ where: { id: event.id } });
    assert.equal(fresh?.status, "COMPLETED");

    globalThis.fetch = originalFetch;
    await prisma.outboxEvent.delete({ where: { id: event.id } });
    await prisma.tripLink.deleteMany({ where: { idempotencyKey } });
    await prisma.bidAcceptance.delete({ where: { id: acceptance.id } });
    await prisma.bidOffer.delete({ where: { id: offer.id } });
    await prisma.bid.delete({ where: { id: bid.id } });
    await prisma.loadRequirement.delete({ where: { id: requirement.id } });
    await prisma.pricingPolicyVersion.delete({ where: { id: policy.id } });
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.company.delete({ where: { id: vendor.id } });
    await prisma.company.delete({ where: { id: client.id } });
  });

  it("retries on TMS 503 then completes on 200", async () => {
    const requirementId = `lr-retry-${suffix}`;
    const bidId = `bid-retry-${suffix}`;
    const idempotencyKey = `tms-handoff:${requirementId}:${bidId}`;

    const client = await prisma.company.create({
      data: {
        legalName: `Client ${suffix}`,
        contactEmail: `c-${suffix}@example.com`,
        tmsClientId: `tms-client-${suffix}`,
      },
    });
    const vendor = await prisma.company.create({
      data: {
        legalName: `Vendor ${suffix}`,
        contactEmail: `v-${suffix}@example.com`,
        tmsVendorId: `tms-vendor-${suffix}`,
      },
    });
    const user = await prisma.user.create({
      data: { email: `u-${suffix}@example.com`, passwordHash: "x" },
    });
    const policy = await prisma.pricingPolicyVersion.create({
      data: { versionLabel: `p-${suffix}`, markupRate: "0.1" },
    });
    const requirement = await prisma.loadRequirement.create({
      data: {
        id: requirementId,
        clientCompanyId: client.id,
        createdByUserId: user.id,
        status: "AWARDED",
        pricingPolicyVersionId: policy.id,
        title: "Retry test load",
        originSummary: "A",
        destinationSummary: "B",
        routeDetails,
        timing,
        materialDescription: "x",
        quantity: 1,
        quantityUnit: "MT",
        vehicleType: "OPEN_BODY",
        vehicleRequirements: "32 ft",
      },
    });
    const bid = await prisma.bid.create({
      data: {
        id: bidId,
        loadRequirementId: requirement.id,
        vendorCompanyId: vendor.id,
        status: "ACCEPTED",
      },
    });
    const offer = await prisma.bidOffer.create({
      data: {
        bidId: bid.id,
        sequenceNumber: 1,
        side: "VENDOR",
        vendorPriceAmount: 80,
        clientPriceAmount: 100,
        currencyCode: "INR",
        pricingPolicyVersionId: policy.id,
        createdByUserId: user.id,
      },
    });
    const acceptance = await prisma.bidAcceptance.create({
      data: {
        bidId: bid.id,
        acceptedOfferId: offer.id,
        acceptedByUserId: user.id,
      },
    });

    await prisma.tripLink.create({
      data: {
        loadRequirementId: requirement.id,
        bidId: bid.id,
        bidAcceptanceId: acceptance.id,
        idempotencyKey,
        handoffStatus: "PENDING",
      },
    });

    const event = await prisma.outboxEvent.create({
      data: {
        aggregateType: "LoadRequirement",
        aggregateId: requirementId,
        eventType: "TMS_INDENT_HANDOFF_REQUESTED",
        status: "PENDING",
        payload: { loadRequirementId: requirementId, bidId, idempotencyKey },
      },
    });

    let calls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = mock.fn(async () => {
      calls += 1;
      if (calls === 1) {
        return new Response("down", { status: 503 });
      }
      return new Response(
        JSON.stringify({
          indentId: "indent-retry-1",
          indentNumber: "IND-R1",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const { processOutboxBatch } = await import(
      "../../src/lib/integration/outbox-processor"
    );

    const first = await processOutboxBatch();
    assert.equal(first.pending, 1);
    const mid = await prisma.outboxEvent.findUnique({ where: { id: event.id } });
    assert.equal(mid?.status, "PENDING");
    assert.ok((mid?.retryCount ?? 0) >= 1);

    const second = await processOutboxBatch();
    assert.ok(second.completed >= 1);

    const done = await prisma.outboxEvent.findUnique({ where: { id: event.id } });
    assert.equal(done?.status, "COMPLETED");

    globalThis.fetch = originalFetch;
    await prisma.outboxEvent.delete({ where: { id: event.id } });
    await prisma.tripLink.deleteMany({ where: { idempotencyKey } });
    await prisma.bidAcceptance.delete({ where: { id: acceptance.id } });
    await prisma.bidOffer.delete({ where: { id: offer.id } });
    await prisma.bid.delete({ where: { id: bid.id } });
    await prisma.loadRequirement.delete({ where: { id: requirement.id } });
    await prisma.pricingPolicyVersion.delete({ where: { id: policy.id } });
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.company.delete({ where: { id: vendor.id } });
    await prisma.company.delete({ where: { id: client.id } });
  });
});
