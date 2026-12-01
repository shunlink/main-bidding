import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { PlatformRole, PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import {
  listVendorAuctionStanding,
} from "../../src/lib/auction/bid-history-service";
import { startAuction } from "../../src/lib/auction/admin-service";
import { submitVendorBid as submitAuctionBid } from "../../src/lib/auction/vendor-service";
import { submitVendorBid as submitNegotiationBid } from "../../src/lib/bids/service";
import { hashPassword } from "../../src/lib/auth/password";
import {
  createDraftRequirement,
  publishRequirement,
} from "../../src/lib/client-requirements/service";
import { AppError } from "../../src/lib/security/errors";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

const validForm = {
  title: "Auction visibility load",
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

describeWithDb("auction vendor bid visibility", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let clientCompanyId: string;
  let clientAdminId: string;
  let vendorAId: string;
  let vendorACompanyId: string;
  let vendorBId: string;
  let vendorBCompanyId: string;
  let houseVendorId: string;
  let houseVendorCompanyId: string;
  let requirementId: string;
  let auctionId: string;
  const previousHouseEnv = process.env.BIDDING_HOUSE_VENDOR_COMPANY_ID;

  before(async () => {
    await prisma.$connect();

    const clientAdmin = await prisma.user.create({
      data: {
        email: `client-auc-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
        emailVerified: new Date(),
      },
    });
    clientAdminId = clientAdmin.id;

    const clientCo = await prisma.company.create({
      data: { legalName: `Client auc ${suffix}`, status: "ACTIVE" },
    });
    clientCompanyId = clientCo.id;

    const vendorAUser = await prisma.user.create({
      data: {
        email: `vendor-a-auc-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
        emailVerified: new Date(),
      },
    });
    vendorAId = vendorAUser.id;

    const vendorACo = await prisma.company.create({
      data: { legalName: `Vendor A auc ${suffix}`, status: "ACTIVE" },
    });
    vendorACompanyId = vendorACo.id;

    const vendorBUser = await prisma.user.create({
      data: {
        email: `vendor-b-auc-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
        emailVerified: new Date(),
      },
    });
    vendorBId = vendorBUser.id;

    const vendorBCo = await prisma.company.create({
      data: { legalName: `Vendor B auc ${suffix}`, status: "ACTIVE" },
    });
    vendorBCompanyId = vendorBCo.id;

    const houseUser = await prisma.user.create({
      data: {
        email: `house-auc-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
        emailVerified: new Date(),
      },
    });
    houseVendorId = houseUser.id;

    const houseCo = await prisma.company.create({
      data: { legalName: `House auc ${suffix}`, status: "ACTIVE" },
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
          userId: vendorAId,
          companyId: vendorACompanyId,
          kind: "VENDOR",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: vendorBId,
          companyId: vendorBCompanyId,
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
          companyId: vendorACompanyId,
          kind: "VENDOR",
          status: "APPROVED",
          submittedAt: new Date(),
          reviewedAt: new Date(),
        },
        {
          companyId: vendorBCompanyId,
          kind: "VENDOR",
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
      ],
    });

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `auc-vis-${suffix}`,
        markupRate: new Decimal("0.1"),
      },
    });

    const draft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: `Auction vis ${suffix}` },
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

    await submitAuctionBid({
      userId: houseVendorId,
      auctionId,
      vendorCompanyId: houseVendorCompanyId,
      bidAmount: 95_000,
    });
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
        companyId: { in: [clientCompanyId, vendorACompanyId, vendorBCompanyId] },
      },
    });
    await prisma.platformMembership.deleteMany({
      where: {
        companyId: {
          in: [
            clientCompanyId,
            vendorACompanyId,
            vendorBCompanyId,
            houseVendorCompanyId,
          ],
        },
      },
    });
    await prisma.company.deleteMany({
      where: {
        id: {
          in: [
            clientCompanyId,
            vendorACompanyId,
            vendorBCompanyId,
            houseVendorCompanyId,
          ],
        },
      },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [clientAdminId, vendorAId, vendorBId, houseVendorId] } },
    });
    await prisma.$disconnect();
  });

  it("exposes L1 standing without competitor identity", async () => {
    await submitAuctionBid({
      userId: vendorAId,
      auctionId,
      vendorCompanyId: vendorACompanyId,
      bidAmount: 50_000,
    });

    const vendorBView = await listVendorAuctionStanding({
      userId: vendorBId,
      auctionId,
      vendorCompanyId: vendorBCompanyId,
    });

    assert.equal(vendorBView.l1?.amountInr, 50_000);
    assert.equal(vendorBView.yourStanding, null);
    assert.equal(vendorBView.currentLowestPrice, 50_000);

    const vendorAView = await listVendorAuctionStanding({
      userId: vendorAId,
      auctionId,
      vendorCompanyId: vendorACompanyId,
    });
    assert.equal(vendorAView.yourStanding?.level, 1);
    assert.equal(vendorAView.yourStanding?.amountInr, 50_000);
  });

  it("blocks leading vendor from bidding again until outbid", async () => {
    await assert.rejects(
      () =>
        submitAuctionBid({
          userId: vendorAId,
          auctionId,
          vendorCompanyId: vendorACompanyId,
          bidAmount: 49_000,
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "ALREADY_LOWEST_LEADER",
    );
  });

  it("lets another vendor place an auction bid after the leader", async () => {
    const result = await submitAuctionBid({
      userId: vendorBId,
      auctionId,
      vendorCompanyId: vendorBCompanyId,
      bidAmount: 48_000,
    });

    assert.equal(result.bidAmount, "48000.00");
    assert.equal(result.currentLowestPrice, "48000.00");
  });

  it("reuses a curated negotiation bid row for live auction bidding", async () => {
    const suffixRow = Date.now();
    const draft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: { ...validForm, title: `Auction reuse ${suffixRow}` },
    });
    const published = await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId: draft.id,
      expectedVersion: draft.version,
    });

    await prisma.bid.create({
      data: {
        loadRequirementId: published.id,
        vendorCompanyId: vendorBCompanyId,
        status: "ACTIVE",
        bidAmount: 0,
      },
    });

    const started = await startAuction(published.id);

    await submitAuctionBid({
      userId: houseVendorId,
      auctionId: started.auctionId,
      vendorCompanyId: houseVendorCompanyId,
      bidAmount: 95_000,
    });

    const result = await submitAuctionBid({
      userId: vendorBId,
      auctionId: started.auctionId,
      vendorCompanyId: vendorBCompanyId,
      bidAmount: 45_000,
    });

    assert.equal(result.bidAmount, "45000.00");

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

  it("lets vendor A rebid after vendor B takes the lead", async () => {
    const rebid = await submitAuctionBid({
      userId: vendorAId,
      auctionId,
      vendorCompanyId: vendorACompanyId,
      bidAmount: 47_000,
    });
    assert.equal(rebid.bidAmount, "47000.00");
    assert.equal(rebid.currentLowestPrice, "47000.00");

    const events = await prisma.auctionBidEvent.findMany({
      where: { auctionId, bid: { vendorCompanyId: vendorACompanyId } },
      orderBy: { createdAt: "asc" },
    });
    assert.equal(events.length, 2);

    const vendorBView = await listVendorAuctionStanding({
      userId: vendorBId,
      auctionId,
      vendorCompanyId: vendorBCompanyId,
    });
    assert.equal(vendorBView.currentLowestPrice, 47_000);
    assert.equal(vendorBView.l1?.amountInr, 47_000);
    assert.equal(vendorBView.yourStanding?.level, 2);
  });

  it("blocks negotiation submit during live auction", async () => {
    await assert.rejects(
      () =>
        submitNegotiationBid({
          userId: vendorBId,
          vendorCompanyId: vendorBCompanyId,
          requirementId,
          vendorPriceInr: "49000",
        }),
      (error: unknown) =>
        error instanceof AppError && error.code === "USE_AUCTION_BID",
    );
  });
});
