import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { PlatformRole, PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import { closeDueAuctions } from "../../src/lib/auction/close-due-auctions";
import { startAuction } from "../../src/lib/auction/admin-service";
import { submitVendorBid } from "../../src/lib/auction/vendor-service";
import { hashPassword } from "../../src/lib/auth/password";
import {
  createDraftRequirement,
  publishRequirement,
} from "../../src/lib/client-requirements/service";
import { AppError } from "../../src/lib/security/errors";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

const validForm = {
  pickup: {
    label: "Origin",
    city: "Pune",
    state: "MH",
    pincode: "411001",
  },
  destination: {
    label: "Dest",
    city: "Chennai",
    state: "TN",
    pincode: "600001",
  },
  timing: {
    pickupAt: hoursFromNow(72),
    bidDurationHours: 6,
  },
  materialDescription: "Test material for close schedule",
  quantity: 10,
  quantityUnit: "MT" as const,
  vehicleType: "OPEN_BODY" as const,
  vehicleRequirements: "32ft",
  clientBudgetInr: "50000",
  additionalInstructions: "",
  singleTruck: true,
};

describeWithDb("auction scheduled close integration", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let clientCompanyId: string;
  let clientAdminId: string;
  let vendorUserId: string;
  let vendorCompanyId: string;
  let requirementId: string;
  let auctionId: string;

  before(async () => {
    await prisma.$connect();

    const clientAdmin = await prisma.user.create({
      data: {
        email: `client-close-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    clientAdminId = clientAdmin.id;
    const clientCo = await prisma.company.create({
      data: { legalName: `Close client ${suffix}`, status: "ACTIVE" },
    });
    clientCompanyId = clientCo.id;

    const vendorUser = await prisma.user.create({
      data: {
        email: `vendor-close-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    vendorUserId = vendorUser.id;
    const vendorCo = await prisma.company.create({
      data: { legalName: `Close vendor ${suffix}`, status: "ACTIVE" },
    });
    vendorCompanyId = vendorCo.id;

    await prisma.platformMembership.createMany({
      data: [
        {
          userId: clientAdminId,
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
      ],
    });

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `close-sched-${suffix}`,
        markupRate: new Decimal("0.1"),
      },
    });

    const draft = await createDraftRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      body: validForm,
    });
    requirementId = draft.id;
    await publishRequirement({
      userId: clientAdminId,
      companyId: clientCompanyId,
      requirementId,
    });
    const started = await startAuction(requirementId);
    auctionId = started.auctionId;

    await prisma.auction.update({
      where: { id: auctionId },
      data: { vendorsUnlockedAt: new Date() },
    });
  });

  after(async () => {
    await prisma.bid.deleteMany({ where: { loadRequirementId: requirementId } });
    await prisma.auction.deleteMany({ where: { loadRequirementId: requirementId } });
    await prisma.loadRequirement.deleteMany({ where: { id: requirementId } });
    await prisma.platformMembership.deleteMany({
      where: {
        userId: { in: [clientAdminId, vendorUserId] },
      },
    });
    await prisma.onboardingApplication.deleteMany({
      where: { companyId: { in: [clientCompanyId, vendorCompanyId] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [clientAdminId, vendorUserId] } },
    });
    await prisma.company.deleteMany({
      where: { id: { in: [clientCompanyId, vendorCompanyId] } },
    });
    await prisma.$disconnect();
  });

  it("rejects bids after scheduled close and closeDueAuctions closes the auction", async () => {
    await prisma.auction.update({
      where: { id: auctionId },
      data: { scheduledCloseAt: new Date(Date.now() - 60_000) },
    });

    await assert.rejects(
      () =>
        submitVendorBid({
          userId: vendorUserId,
          vendorCompanyId,
          auctionId,
          bidAmount: 45000,
        }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        const code = (err as AppError).code;
        assert.ok(
          code === "AUCTION_CLOSED" ||
            code === "REQUIREMENT_NOT_AUCTION_LIVE" ||
            code === "AUCTION_NOT_LIVE",
        );
        return true;
      },
    );

    await closeDueAuctions();
    const auction = await prisma.auction.findUniqueOrThrow({ where: { id: auctionId } });
    assert.equal(auction.status, "CLOSED");
  });
});