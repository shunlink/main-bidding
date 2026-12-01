import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PlatformRole, PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import { awardRequirementToBid } from "../../src/lib/bids/award-service";
import {
  acceptLatestOffer,
  counterClientOffer,
} from "../../src/lib/bids/negotiation-service";
import {
  getClientBidNegotiation,
  listClientBidsForRequirement,
  rejectClientBid,
  submitVendorBid,
} from "../../src/lib/bids/service";
import {
  createDraftRequirement,
  publishRequirement,
} from "../../src/lib/client-requirements/service";
import { AppError } from "../../src/lib/security/errors";
import { hashPassword } from "../../src/lib/auth/password";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

const validForm = {
  title: "Bid flow load",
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
  timing: {
    pickupAt: hoursFromNow(72),
    deliveryBy: hoursFromNow(96),
    bidDurationHours: 6,
  },
  materialDescription: "Steel coils",
  quantity: 20,
  quantityUnit: "MT" as const,
  vehicleType: "OPEN_BODY" as const,
  vehicleRequirements: "32 ft",
  additionalInstructions: "",
  clientBudgetInr: "80000",
  singleTruck: true,
};

describeWithDb("bids phase 5–6", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let clientCompanyId: string;
  let vendorCompanyId: string;
  let otherVendorCompanyId: string;
  let clientUserId: string;
  let vendorUserId: string;
  let otherVendorUserId: string;
  let requirementId: string;
  let markupRate: Decimal;

  before(async () => {
    await prisma.$connect();
    markupRate = new Decimal("0.10");

    const policy = await prisma.pricingPolicyVersion.create({
      data: { versionLabel: `bids-${suffix}`, markupRate },
    });

    const clientUser = await prisma.user.create({
      data: {
        email: `bid-client-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    clientUserId = clientUser.id;

    const vendorUser = await prisma.user.create({
      data: {
        email: `bid-vendor-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    vendorUserId = vendorUser.id;

    const otherVendorUser = await prisma.user.create({
      data: {
        email: `bid-vendor2-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    otherVendorUserId = otherVendorUser.id;

    const clientCo = await prisma.company.create({
      data: { legalName: `Bid Client ${suffix}`, status: "ACTIVE" },
    });
    clientCompanyId = clientCo.id;

    const vendorCo = await prisma.company.create({
      data: {
        legalName: `Bid Vendor ${suffix}`,
        tradeName: "Fast Haul",
        status: "ACTIVE",
      },
    });
    vendorCompanyId = vendorCo.id;

    const otherVendorCo = await prisma.company.create({
      data: { legalName: `Bid Vendor B ${suffix}`, status: "ACTIVE" },
    });
    otherVendorCompanyId = otherVendorCo.id;

    await prisma.platformMembership.createMany({
      data: [
        {
          userId: clientUserId,
          companyId: clientCompanyId,
          kind: "CLIENT",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: vendorUserId,
          companyId: vendorCompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: otherVendorUserId,
          companyId: otherVendorCompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
      ],
    });

    await prisma.onboardingApplication.createMany({
      data: [
        {
          companyId: clientCompanyId,
          kind: "CLIENT",
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
        },
        {
          companyId: vendorCompanyId,
          kind: "VENDOR",
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
        },
        {
          companyId: otherVendorCompanyId,
          kind: "VENDOR",
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
        },
      ],
    });

    await prisma.pricingPolicyVersion.update({
      where: { id: policy.id },
      data: { effectiveFrom: new Date(0) },
    });

    const draft = await createDraftRequirement({
      userId: clientUserId,
      companyId: clientCompanyId,
      body: validForm,
    });

    const published = await publishRequirement({
      userId: clientUserId,
      companyId: clientCompanyId,
      requirementId: draft.id,
    });
    requirementId = published.id;

    await prisma.loadRequirement.update({
      where: { id: requirementId },
      data: { status: "CURATED" },
    });
  });

  after(async () => {
    await prisma.outboxEvent.deleteMany({
      where: { aggregateId: requirementId },
    });
    await prisma.tripLink.deleteMany({
      where: { loadRequirementId: requirementId },
    });
    await prisma.bidAcceptance.deleteMany({
      where: { bid: { loadRequirementId: requirementId } },
    });
    await prisma.bidOffer.deleteMany({
      where: { bid: { loadRequirementId: requirementId } },
    });
    await prisma.bid.deleteMany({ where: { loadRequirementId: requirementId } });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: { loadRequirementId: requirementId },
    });
    await prisma.auditEvent.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, vendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.loadRequirement.deleteMany({ where: { id: requirementId } });
    await prisma.onboardingApplication.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, vendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.platformMembership.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, vendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.company.deleteMany({
      where: {
        id: { in: [clientCompanyId, vendorCompanyId, otherVendorCompanyId] },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: { in: [clientUserId, vendorUserId, otherVendorUserId] },
      },
    });
    await prisma.$disconnect();
  });

  it("computes client price from vendor bid using frozen snapshot", async () => {
    const view = await submitVendorBid({
      userId: vendorUserId,
      vendorCompanyId,
      requirementId,
      vendorPriceInr: "60000",
    });
    assert.equal(view.latestVendorPriceInr, "60000.00");
    assert.equal(view.offers[0].sequenceNumber, 1);

    const clientView = await getClientBidNegotiation({
      userId: clientUserId,
      clientCompanyId,
      bidId: view.bidId,
    });
    assert.equal(clientView.latestClientPriceInr, "66000.00");
    assert.equal("vendorPriceInr" in clientView.offers[0], false);
  });

  it("prevents duplicate vendor bids", async () => {
    await assert.rejects(
      () =>
        submitVendorBid({
          userId: vendorUserId,
          vendorCompanyId,
          requirementId,
          vendorPriceInr: "61000",
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "DUPLICATE_BID",
    );
  });

  it("isolates client bid list to owning company", async () => {
    const list = await listClientBidsForRequirement({
      userId: clientUserId,
      clientCompanyId,
      requirementId,
      query: { page: 1, pageSize: 20, status: "ALL" },
    });
    assert.equal(list.total, 1);
    assert.equal(list.items[0].vendor.tradeName, "Fast Haul");
  });

  it("supports client counteroffer and vendor acceptance", async () => {
    await submitVendorBid({
      userId: otherVendorUserId,
      vendorCompanyId: otherVendorCompanyId,
      requirementId,
      vendorPriceInr: "50000",
    });

    const bid = await prisma.bid.findFirstOrThrow({
      where: { loadRequirementId: requirementId, vendorCompanyId },
      include: { offers: { orderBy: { sequenceNumber: "asc" } } },
    });
    const latest = bid.offers[bid.offers.length - 1];

    const countered = await counterClientOffer({
      userId: clientUserId,
      clientCompanyId,
      bidId: bid.id,
      clientPriceInr: "64900.00",
      expectedLatestOfferId: latest.id,
    });
    assert.equal(countered.latestClientPriceInr, "64900.00");
    assert.equal(countered.offers.length, 2);

    const latestAfter = countered.offers[countered.offers.length - 1];
    const accepted = await acceptLatestOffer({
      userId: vendorUserId,
      companyId: vendorCompanyId,
      kind: "VENDOR",
      bidId: bid.id,
      offerId: latestAfter.offerId,
    });
    assert.equal(accepted.hasAgreedOffer, true);
  });

  it("awards requirement and records outbox without TMS call", async () => {
    const bid = await prisma.bid.findFirstOrThrow({
      where: { loadRequirementId: requirementId, vendorCompanyId },
    });

    const award = await awardRequirementToBid({
      userId: clientUserId,
      clientCompanyId,
      requirementId,
      bidId: bid.id,
    });
    assert.equal(award.handoffStatus, "PENDING");

    const outbox = await prisma.outboxEvent.findFirst({
      where: {
        aggregateId: requirementId,
        eventType: "TMS_INDENT_HANDOFF_REQUESTED",
      },
    });
    assert.ok(outbox);

    const tripLink = await prisma.tripLink.findUnique({
      where: { id: award.tripLinkId },
    });
    assert.equal(tripLink?.handoffStatus, "PENDING");
    assert.equal(tripLink?.tmsIndentRef, null);

    const losing = await prisma.bid.findFirst({
      where: {
        loadRequirementId: requirementId,
        vendorCompanyId: otherVendorCompanyId,
      },
    });
    assert.equal(losing?.status, "SUPERSEDED");

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: otherVendorUserId,
          vendorCompanyId: otherVendorCompanyId,
          requirementId,
          vendorPriceInr: "51000",
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "REQUIREMENT_NOT_OPEN",
    );
  });

  it("rejects bid for client", async () => {
    const draft2 = await prisma.loadRequirement.create({
      data: {
        clientCompanyId,
        status: "CURATED",
        publishedAt: new Date(),
        title: "Second",
        originSummary: "A",
        destinationSummary: "B",
        routeDetails: {
          pickup: validForm.pickup,
          destination: validForm.destination,
        },
        timing: validForm.timing,
        materialDescription: "x",
        quantity: new Decimal(1),
        quantityUnit: "MT",
        vehicleType: "OPEN_BODY",
        vehicleRequirements: "x",
        singleTruck: true,
      },
    });
    await prisma.requirementPricingSnapshot.create({
      data: {
        loadRequirementId: draft2.id,
        pricingPolicyVersionId: (
          await prisma.pricingPolicyVersion.findFirstOrThrow()
        ).id,
        markupRate,
      },
    });

    const submitted = await submitVendorBid({
      userId: vendorUserId,
      vendorCompanyId,
      requirementId: draft2.id,
      vendorPriceInr: "10000",
    });

    const rejected = await rejectClientBid({
      userId: clientUserId,
      clientCompanyId,
      bidId: submitted.bidId,
    });
    assert.equal(rejected.bidStatus, "REJECTED");

    await prisma.bid.deleteMany({ where: { loadRequirementId: draft2.id } });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: { loadRequirementId: draft2.id },
    });
    await prisma.loadRequirement.delete({ where: { id: draft2.id } });
  });
});
