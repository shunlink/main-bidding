import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaClient } from "@prisma/client";
import Decimal from "decimal.js";

import { getActivePricingPolicyVersion } from "../../src/lib/pricing/active-policy";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

describeWithDb("active pricing policy", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  const asOf = new Date("2030-06-01T12:00:00.000Z");
  let activeId: string;
  let futureId: string;

  before(async () => {
    await prisma.$connect();
    const active = await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `active-${suffix}`,
        markupRate: new Decimal("0.08"),
        effectiveFrom: new Date("2030-06-01T11:00:00.000Z"),
      },
    });
    activeId = active.id;

    const future = await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `future-${suffix}`,
        markupRate: new Decimal("0.99"),
        effectiveFrom: new Date("2030-06-01T13:00:00.000Z"),
      },
    });
    futureId = future.id;
  });

  after(async () => {
    await prisma.pricingPolicyVersion.deleteMany({
      where: { id: { in: [activeId, futureId] } },
    });
    await prisma.$disconnect();
  });

  it("selects the latest policy effective at the given time", async () => {
    const policy = await getActivePricingPolicyVersion(asOf);
    assert.equal(policy.id, activeId);
    assert.equal(policy.markupRate.toString(), "0.08");
  });

  it("ignores future-dated policy versions", async () => {
    const policy = await getActivePricingPolicyVersion(asOf);
    assert.notEqual(policy.id, futureId);
  });
});
