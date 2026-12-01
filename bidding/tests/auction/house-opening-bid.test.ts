import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { PlatformRole, PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import { startAuction } from "../../src/lib/auction/admin-service";
import { submitVendorBid } from "../../src/lib/auction/vendor-service";
import { hashPassword } from "../../src/lib/auth/password";
import {
  createDraftRequirement,
  publishRequirement,
} from "../../src/lib/client-requirements/service";
import { AppError } from "../../src/lib/security/errors";
import {
  countPublishedRequirementsForVendor,
  getPublishedRequirementForVendor,
  listPublishedRequirementsForVendor,
} from "../../src/lib/vendor/discovery-service";
import { getVendorDashboardSummary } from "../../src/lib/vendor/dashboard-service";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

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
    pickupAt: "2026-12-01T08:00:00.000Z",
    deliveryBy: "2026-12-02T20:00:00.000Z",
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
  let auctionId: string;
  const previousHouseEnv = process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;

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

    const started = await startAuction(requirementId);
    auctionId = started.auctionId;
  });

  after(async () => {
    if (previousHouseEnv === undefined) {
      delete process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;
    } else {
      process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID = previousHouseEnv;
    }
    await prisma.auctionBidEvent.deleteMany({
      where: { auction: { loadRequirementId: requirementId } },
    });
    await prisma.bid.deleteMany({ where: { loadRequirementId: requirementId } });
    await prisma.auction.deleteMany({ where: { loadRequirementId: requirementId } });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: { loadRequirementId: requirementId },
    });
    await prisma.loadRequirement.deleteMany({ where: { id: requirementId } });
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
    await prisma.pricingPolicyVersion.deleteMany({
      where: { versionLabel: `house-open-${suffix}` },
    });
    await prisma.$disconnect();
  });

  it("hides auction from other vendors until house opening bid", async () => {
    assert.equal(await countPublishedRequirementsForVendor(houseVendorCompanyId), 1);
    assert.equal(await countPublishedRequirementsForVendor(otherVendorCompanyId), 0);

    const houseDashboard = await getVendorDashboardSummary({
      userId: houseVendorId,
      companyId: houseVendorCompanyId,
    });
    assert.equal(houseDashboard.discovery.publishedLoads, 1);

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
    assert.equal(list.items.length, 0);

    await assert.rejects(
      () =>
        getPublishedRequirementForVendor({
          userId: otherVendorId,
          companyId: otherVendorCompanyId,
          requirementId,
        }),
      (error: unknown) => error instanceof AppError && error.code === "NOT_FOUND",
    );

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: otherVendorId,
          auctionId,
          vendorCompanyId: otherVendorCompanyId,
          bidAmount: 90_000,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "HOUSE_BID_PENDING",
    );
  });

  it("lets house vendor see load and rejects bid above margin cap", async () => {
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
    assert.ok(houseList.items.some((row) => row.id === requirementId));

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: houseVendorId,
          auctionId,
          vendorCompanyId: houseVendorCompanyId,
          bidAmount: 96_000,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "OPENING_BID_ABOVE_CAP",
    );
  });

  it("unlocks load for all vendors after house opening bid", async () => {
    await submitVendorBid({
      userId: houseVendorId,
      auctionId,
      vendorCompanyId: houseVendorCompanyId,
      bidAmount: 94_000,
    });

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
      auctionId,
      vendorCompanyId: otherVendorCompanyId,
      bidAmount: 93_000,
    });
  });
});