import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { PlatformRole, PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import { startAuction } from "../../src/lib/auction/admin-service";
import { openingBidCapInr } from "../../src/lib/auction/opening-bid-policy";
import { submitVendorBid } from "../../src/lib/auction/vendor-service";
import { hashPassword } from "../../src/lib/auth/password";
import {
  createDraftRequirement,
  publishRequirement,
} from "../../src/lib/client-requirements/service";
import { AppError } from "../../src/lib/security/errors";
import { listPublishedRequirementsForVendor } from "../../src/lib/vendor/discovery-service";
import { getVendorDashboardSummary } from "../../src/lib/vendor/dashboard-service";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

const validForm = {
  title: "House opening load",
  pickup: {
    label: "Pune depot",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
  },
  destination: {
    label: "Chennai WH",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600001",
  },
  timing: {
    pickupAt: hoursFromNow(72),
    deliveryBy: hoursFromNow(96),
    bidDurationHours: 6,
  },
  materialDescription: "HR coils palletized and strapped",
  quantity: 24,
  quantityUnit: "MT" as const,
  vehicleType: "OPEN_BODY" as const,
  vehicleRequirements: "32 ft MXL tarpaulin",
  additionalInstructions: "Gate pass required",
  singleTruck: true,
  clientBudgetInr: "100000",
};

describeWithDb("house opening bid", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let clientCompanyId: string;
  let clientAdminId: string;
  let houseVendorId: string;
  let houseVendorCompanyId: string;
  let otherVendorId: string;
  let otherVendorCompanyId: string;
  let requirementId: string;
  const previousHouseEnv = process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;
  const previousAutoEnv = process.env.BIDDING_AUTO_OPENING_BID;

  before(async () => {
    await prisma.$connect();

    const clientAdmin = await prisma.user.create({
      data: {
        email: `client-house-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    clientAdminId = clientAdmin.id;

    const clientCo = await prisma.company.create({
      data: { legalName: `Client house ${suffix}`, status: "ACTIVE" },
    });
    clientCompanyId = clientCo.id;

    const houseUser = await prisma.user.create({
      data: {
        email: `house-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    houseVendorId = houseUser.id;
    const houseCo = await prisma.company.create({
      data: { legalName: `House ${suffix}`, status: "ACTIVE" },
    });
    houseVendorCompanyId = houseCo.id;
    process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID = houseVendorCompanyId;
    delete process.env.BIDDING_AUTO_OPENING_BID;

    const otherUser = await prisma.user.create({
      data: {
        email: `other-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    otherVendorId = otherUser.id;
    const otherCo = await prisma.company.create({
      data: { legalName: `Other ${suffix}`, status: "ACTIVE" },
    });
    otherVendorCompanyId = otherCo.id;

    await prisma.platformMembership.createMany({
      data: [
        {
          userId: clientAdminId,
          companyId: clientCompanyId,
          kind: "CLIENT",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: houseVendorId,
          companyId: houseVendorCompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: otherVendorId,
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
          companyId: houseVendorCompanyId,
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

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `house-open-${suffix}`,
        markupRate: new Decimal("0.1"),
      },
    });

    const draft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: `House open ${suffix}` },
    });

    const published = await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId: draft.id,
      expectedVersion: draft.version,
    });
    requirementId = published.id;
  });

  after(async () => {
    if (previousHouseEnv === undefined) {
      delete process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;
    } else {
      process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID = previousHouseEnv;
    }
    if (previousAutoEnv === undefined) {
      delete process.env.BIDDING_AUTO_OPENING_BID;
    } else {
      process.env.BIDDING_AUTO_OPENING_BID = previousAutoEnv;
    }
    await prisma.auditEvent.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, houseVendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    const testRequirementIds = (
      await prisma.loadRequirement.findMany({
        where: { clientCompanyId },
        select: { id: true },
      })
    ).map((row) => row.id);
    if (testRequirementIds.length > 0) {
      await prisma.auctionBidEvent.deleteMany({
        where: { auction: { loadRequirementId: { in: testRequirementIds } } },
      });
      await prisma.bid.deleteMany({
        where: { loadRequirementId: { in: testRequirementIds } },
      });
      await prisma.auction.deleteMany({
        where: { loadRequirementId: { in: testRequirementIds } },
      });
      await prisma.requirementPricingSnapshot.deleteMany({
        where: { loadRequirementId: { in: testRequirementIds } },
      });
      await prisma.loadRequirement.deleteMany({
        where: { id: { in: testRequirementIds } },
      });
    }
    await prisma.onboardingApplication.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, houseVendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.platformMembership.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, houseVendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.company.deleteMany({
      where: {
        id: {
          in: [clientCompanyId, houseVendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [clientAdminId, houseVendorId, otherVendorId] } },
    });
    const policyRows = await prisma.pricingPolicyVersion.findMany({
      where: { versionLabel: `house-open-${suffix}` },
      select: { id: true },
    });
    const policyIds = policyRows.map((row) => row.id);
    if (policyIds.length > 0) {
      await prisma.bidOffer.deleteMany({
        where: { pricingPolicyVersionId: { in: policyIds } },
      });
      await prisma.requirementPricingSnapshot.deleteMany({
        where: { pricingPolicyVersionId: { in: policyIds } },
      });
    }
    await prisma.pricingPolicyVersion.deleteMany({
      where: { versionLabel: `house-open-${suffix}` },
    });
    await prisma.$disconnect();
  });

  it("places opening bid automatically at 5% margin when auction starts", async () => {
    const started = await startAuction(requirementId);
    assert.equal(started.openingBidPlaced, true);

    const auction = await prisma.auction.findUniqueOrThrow({
      where: { id: started.auctionId },
    });
    assert.ok(auction.auctionStartedAt);
    assert.ok(auction.scheduledCloseAt);
    assert.ok(started.scheduledCloseAt);
    assert.ok(auction.vendorsUnlockedAt);
    const expectedCap = openingBidCapInr(new Decimal(validForm.clientBudgetInr));
    assert.ok(
      new Decimal(auction.currentLowestPrice?.toString() ?? "0").equals(expectedCap),
      `expected lowest price ${expectedCap.toFixed(2)}`,
    );

    const list = await listPublishedRequirementsForVendor({
      userId: otherVendorId,
      companyId: otherVendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: false,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.ok(list.items.some((row) => row.id === requirementId));

    await submitVendorBid({
      userId: otherVendorId,
      auctionId: started.auctionId,
      vendorCompanyId: otherVendorCompanyId,
      bidAmount: 93_000,
    });
  });

  it("hides auction from other vendors when auto opening is disabled", async () => {
    process.env.BIDDING_AUTO_OPENING_BID = "false";

    const draft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: `House manual ${suffix}` },
    });
    const published = await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId: draft.id,
      expectedVersion: draft.version,
    });

    const started = await startAuction(published.id);
    assert.equal(started.openingBidPlaced, false);

    const hiddenForOther = await listPublishedRequirementsForVendor({
      userId: otherVendorId,
      companyId: otherVendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: false,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.ok(!hiddenForOther.items.some((row) => row.id === published.id));

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: otherVendorId,
          auctionId: started.auctionId,
          vendorCompanyId: otherVendorCompanyId,
          bidAmount: 90_000,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "HOUSE_BID_PENDING",
    );

    const houseList = await listPublishedRequirementsForVendor({
      userId: houseVendorId,
      companyId: houseVendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: false,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.ok(houseList.items.some((row) => row.id === published.id));

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: houseVendorId,
          auctionId: started.auctionId,
          vendorCompanyId: houseVendorCompanyId,
          bidAmount: 96_000,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "OPENING_BID_ABOVE_CAP",
    );

    await submitVendorBid({
      userId: houseVendorId,
      auctionId: started.auctionId,
      vendorCompanyId: houseVendorCompanyId,
      bidAmount: 94_000,
    });

    const houseDashboard = await getVendorDashboardSummary({
      userId: houseVendorId,
      companyId: houseVendorCompanyId,
    });
    assert.ok(houseDashboard.discovery.publishedLoads >= 1);

    const otherList = await listPublishedRequirementsForVendor({
      userId: otherVendorId,
      companyId: otherVendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: false,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.ok(otherList.items.some((row) => row.id === published.id));

    await prisma.auctionBidEvent.deleteMany({
      where: { auction: { loadRequirementId: published.id } },
    });
    await prisma.bid.deleteMany({ where: { loadRequirementId: published.id } });
    await prisma.auction.deleteMany({ where: { loadRequirementId: published.id } });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: { loadRequirementId: published.id },
    });
    await prisma.loadRequirement.deleteMany({ where: { id: published.id } });
  });

  it("idempotent startAuction retries auto opening when still locked", async () => {
    const retry = await startAuction(requirementId);
    assert.equal(retry.openingBidPlaced, false);
    const auction = await prisma.auction.findUniqueOrThrow({
      where: { id: retry.auctionId },
    });
    assert.ok(auction.vendorsUnlockedAt);
  });
});