import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

describeWithDb("database constraints", () => {
  const prisma = new PrismaClient();

  before(async () => {
    await prisma.$connect();
  });

  after(async () => {
    await prisma.$disconnect();
  });

  it("enforces unique vendor bid per load requirement", async () => {
    const suffix = Date.now();
    const client = await prisma.company.create({
      data: { legalName: `Client Co ${suffix}`, status: "ACTIVE" },
    });
    const vendor = await prisma.company.create({
      data: { legalName: `Vendor Co ${suffix}`, status: "ACTIVE" },
    });
    const policy = await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `v-${suffix}`,
        markupRate: new Decimal("0.10"),
      },
    });
    const requirement = await prisma.loadRequirement.create({
      data: {
        clientCompanyId: client.id,
        title: `Load ${suffix}`,
        originSummary: "Origin",
        destinationSummary: "Destination",
        routeDetails: {
          pickup: { label: "Origin" },
          destination: { label: "Destination" },
        },
        timing: { pickupAt: "2026-10-15T08:00:00.000Z" },
        materialDescription: "Sample material description",
        quantity: new Decimal("1"),
        quantityUnit: "MT",
        vehicleType: "OPEN_BODY",
        vehicleRequirements: "Standard",
        pricingPolicyVersionId: policy.id,
        status: "PUBLISHED",
      },
    });

    await prisma.bid.create({
      data: {
        loadRequirementId: requirement.id,
        vendorCompanyId: vendor.id,
      },
    });

    await assert.rejects(
      prisma.bid.create({
        data: {
          loadRequirementId: requirement.id,
          vendorCompanyId: vendor.id,
        },
      }),
    );

    await prisma.bid.deleteMany({ where: { loadRequirementId: requirement.id } });
    await prisma.loadRequirement.delete({ where: { id: requirement.id } });
    await prisma.pricingPolicyVersion.delete({ where: { id: policy.id } });
    await prisma.company.deleteMany({
      where: { id: { in: [client.id, vendor.id] } },
    });
  });
});
