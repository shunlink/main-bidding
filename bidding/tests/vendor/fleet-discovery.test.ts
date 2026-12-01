import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaClient, PlatformRole } from "@prisma/client";
import Decimal from "decimal.js";

import { hashPassword } from "../../src/lib/auth/password";
import { startAuction } from "../../src/lib/auction/admin-service";
import { submitVendorBid as submitAuctionBid } from "../../src/lib/auction/vendor-service";
import { createDraftRequirement, publishRequirement } from "../../src/lib/client-requirements/service";
import {
  createVendorVehicle,
  getVendorVehicle,
  listVendorDrivers,
} from "../../src/lib/vendor/fleet-service";
import {
  getPublishedRequirementForVendor,
  listPublishedRequirementsForVendor,
} from "../../src/lib/vendor/discovery-service";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

const validForm = {
  title: "Vendor discovery load",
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

describeWithDb("vendor fleet and discovery", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let clientCompanyId: string;
  let vendorCompanyId: string;
  let otherVendorCompanyId: string;
  let clientAdminId: string;
  let vendorAdminId: string;
  let pendingVendorAdminId: string;
  let publishedRequirementId: string;
  let draftRequirementId: string;
  let vehicleId: string;
  let houseVendorId: string;
  let houseVendorCompanyId: string;
  let auctionId: string;
  const previousHouseEnv = process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;

  before(async () => {
    await prisma.$connect();

    const clientAdmin = await prisma.user.create({
      data: {
        email: `vendor-test-client-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    clientAdminId = clientAdmin.id;

    const vendorAdmin = await prisma.user.create({
      data: {
        email: `vendor-test-approved-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    vendorAdminId = vendorAdmin.id;

    const pendingAdmin = await prisma.user.create({
      data: {
        email: `vendor-test-pending-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    pendingVendorAdminId = pendingAdmin.id;

    const clientCompany = await prisma.company.create({
      data: { legalName: `Client ${suffix}`, status: "ACTIVE" },
    });
    clientCompanyId = clientCompany.id;

    const vendorCompany = await prisma.company.create({
      data: { legalName: `Vendor ${suffix}`, status: "ACTIVE" },
    });
    vendorCompanyId = vendorCompany.id;

    const otherVendor = await prisma.company.create({
      data: { legalName: `Other vendor ${suffix}`, status: "ACTIVE" },
    });
    otherVendorCompanyId = otherVendor.id;

    const houseUser = await prisma.user.create({
      data: {
        email: `house-disc-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    houseVendorId = houseUser.id;
    const houseCo = await prisma.company.create({
      data: { legalName: `House disc ${suffix}`, status: "ACTIVE" },
    });
    houseVendorCompanyId = houseCo.id;
    process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID = houseVendorCompanyId;

    await prisma.platformMembership.createMany({
      data: [
        {
          userId: clientAdminId,
          companyId: clientCompanyId,
          kind: "CLIENT",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: vendorAdminId,
          companyId: vendorCompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: pendingVendorAdminId,
          companyId: otherVendorCompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: houseVendorId,
          companyId: houseVendorCompanyId,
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
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        {
          companyId: houseVendorCompanyId,
          kind: "VENDOR",
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
        },
      ],
    });

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `vendor-phase4-${suffix}`,
        markupRate: new Decimal("0.12"),
      },
    });

    const draftOnly = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: "Draft only load" },
    });
    draftRequirementId = draftOnly.id;

    const toPublish = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: validForm,
    });

    const published = await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId: toPublish.id,
      expectedVersion: toPublish.version,
    });
    const started = await startAuction(published.id);
    auctionId = started.auctionId;
    await submitAuctionBid({
      userId: houseVendorId,
      auctionId,
      vendorCompanyId: houseVendorCompanyId,
      bidAmount: 95_000,
    });
    publishedRequirementId = published.id;

    const vehicle = await createVendorVehicle({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
      body: { registration: `MH12-${suffix}`, vehicleType: "OPEN_BODY" },
    });
    vehicleId = vehicle.id;
  });

  after(async () => {
    if (previousHouseEnv === undefined) {
      delete process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;
    } else {
      process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID = previousHouseEnv;
    }
    await prisma.auditEvent.deleteMany({
      where: {
        companyId: {
          in: [clientCompanyId, vendorCompanyId, otherVendorCompanyId],
        },
      },
    });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: {
        loadRequirement: { clientCompanyId },
      },
    });
    await prisma.loadRequirement.deleteMany({
      where: { clientCompanyId },
    });
    await prisma.vehicle.deleteMany({
      where: {
        companyId: { in: [vendorCompanyId, otherVendorCompanyId] },
      },
    });
    await prisma.driver.deleteMany({
      where: {
        companyId: { in: [vendorCompanyId, otherVendorCompanyId] },
      },
    });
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
    await prisma.pricingPolicyVersion.deleteMany({
      where: { versionLabel: `vendor-phase4-${suffix}` },
    });
    await prisma.company.deleteMany({
      where: {
        id: {
          in: [
            clientCompanyId,
            vendorCompanyId,
            otherVendorCompanyId,
            houseVendorCompanyId,
          ],
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: {
          in: [
            clientAdminId,
            vendorAdminId,
            pendingVendorAdminId,
            houseVendorId,
          ],
        },
      },
    });
    await prisma.$disconnect();
  });

  it("blocks unapproved vendors from discovery", async () => {
    await assert.rejects(
      listPublishedRequirementsForVendor({
        userId: pendingVendorAdminId,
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
      }),
    );
  });

  it("lists only auction-live requirements for approved vendors", async () => {
    const list = await listPublishedRequirementsForVendor({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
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
    assert.ok(list.items.some((row) => row.id === publishedRequirementId));
    assert.equal(
      list.items.some((row) => row.id === draftRequirementId),
      false,
    );
  });

  it("omits client budget and pricing fields from vendor detail", async () => {
    const detail = await getPublishedRequirementForVendor({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
      requirementId: publishedRequirementId,
    });
    assert.equal("clientBudgetInr" in detail, false);
    assert.equal("clientBudgetAmount" in detail, false);
    assert.equal("markupRate" in detail, false);
    assert.equal(detail.additionalInstructions, "Gate pass required");
  });

  it("enforces cross-company fleet access", async () => {
    await assert.rejects(
      getVendorVehicle({
        userId: vendorAdminId,
        companyId: otherVendorCompanyId,
        vehicleId,
      }),
    );
  });

  it("filters discovery by fleet vehicle type when matchMyFleet is enabled", async () => {
    const matched = await listPublishedRequirementsForVendor({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: true,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.ok(matched.items.some((row) => row.id === publishedRequirementId));

    const tankerDraft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: "Tanker load", vehicleType: "TANKER" },
    });
    await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId: tankerDraft.id,
      expectedVersion: tankerDraft.version,
    });

    const filtered = await listPublishedRequirementsForVendor({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
      query: {
        search: "",
        vehicleType: "ALL",
        matchMyFleet: true,
        sortBy: "publishedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 20,
      },
    });
    assert.equal(
      filtered.items.some((row) => row.id === tankerDraft.id),
      false,
    );
  });

  it("records audit events for fleet mutations", async () => {
    await listVendorDrivers({
      userId: vendorAdminId,
      companyId: vendorCompanyId,
    });
    const events = await prisma.auditEvent.findMany({
      where: {
        companyId: vendorCompanyId,
        entityType: "Vehicle",
        action: "CREATED",
      },
    });
    assert.ok(events.length >= 1);
  });
});
