import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaClient, PlatformRole } from "@prisma/client";
import Decimal from "decimal.js";

import { hashPassword } from "../../src/lib/auth/password";
import {
  cancelRequirement,
  createDraftRequirement,
  getClientRequirementDetail,
  publishRequirement,
  updateDraftRequirement,
} from "../../src/lib/client-requirements/service";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

const validForm = {
  title: "Pune to Chennai steel",
  pickup: {
    label: "Chakan plant gate 3",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
  },
  destination: {
    label: "Oragadam warehouse",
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
  clientBudgetInr: "72000.50",
  additionalInstructions: "Gate pass required",
  singleTruck: true,
};

describeWithDb("client requirements service", () => {
  const prisma = new PrismaClient();
  const suffix = Date.now();
  let companyId: string;
  let otherCompanyId: string;
  let adminUserId: string;
  let memberUserId: string;
  let unapprovedCompanyId: string;

  before(async () => {
    await prisma.$connect();

    const admin = await prisma.user.create({
      data: {
        email: `client-admin-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    adminUserId = admin.id;

    const member = await prisma.user.create({
      data: {
        email: `client-member-${suffix}@example.com`,
        passwordHash: await hashPassword("TestPass123!"),
      },
    });
    memberUserId = member.id;

    const company = await prisma.company.create({
      data: { legalName: `Client ${suffix}`, status: "ACTIVE" },
    });
    companyId = company.id;

    const other = await prisma.company.create({
      data: { legalName: `Other ${suffix}`, status: "ACTIVE" },
    });
    otherCompanyId = other.id;

    const unapproved = await prisma.company.create({
      data: { legalName: `Unapproved ${suffix}`, status: "DRAFT" },
    });
    unapprovedCompanyId = unapproved.id;

    await prisma.platformMembership.createMany({
      data: [
        {
          userId: adminUserId,
          companyId,
          kind: "CLIENT",
          role: PlatformRole.COMPANY_ADMIN,
        },
        {
          userId: memberUserId,
          companyId,
          kind: "CLIENT",
          role: PlatformRole.COMPANY_MEMBER,
        },
      ],
    });

    await prisma.onboardingApplication.create({
      data: {
        companyId,
        kind: "CLIENT",
        status: "APPROVED",
        submittedAt: new Date(),
        reviewedAt: new Date(),
      },
    });

    await prisma.platformMembership.create({
      data: {
        userId: adminUserId,
        companyId: unapprovedCompanyId,
        kind: "CLIENT",
        role: PlatformRole.COMPANY_ADMIN,
      },
    });

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `phase3-${suffix}`,
        markupRate: new Decimal("0.12"),
      },
    });
  });

  after(async () => {
    await prisma.auditEvent.deleteMany({
      where: { companyId: { in: [companyId, otherCompanyId, unapprovedCompanyId] } },
    });
    await prisma.requirementPricingSnapshot.deleteMany({
      where: {
        loadRequirement: {
          clientCompanyId: {
            in: [companyId, otherCompanyId, unapprovedCompanyId],
          },
        },
      },
    });
    await prisma.loadRequirement.deleteMany({
      where: {
        clientCompanyId: {
          in: [companyId, otherCompanyId, unapprovedCompanyId],
        },
      },
    });
    await prisma.onboardingApplication.deleteMany({
      where: {
        companyId: { in: [companyId, unapprovedCompanyId] },
      },
    });
    await prisma.platformMembership.deleteMany({
      where: {
        companyId: { in: [companyId, otherCompanyId, unapprovedCompanyId] },
      },
    });
    await prisma.pricingPolicyVersion.deleteMany({
      where: { versionLabel: `phase3-${suffix}` },
    });
    await prisma.company.deleteMany({
      where: {
        id: { in: [companyId, otherCompanyId, unapprovedCompanyId] },
      },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [adminUserId, memberUserId] } },
    });
    await prisma.$disconnect();
  });

  it("blocks unapproved companies from creating drafts", async () => {
    await assert.rejects(
      createDraftRequirement({
        userId: adminUserId,
        companyId: unapprovedCompanyId,
        body: validForm,
      }),
    );
  });

  it("blocks company members from creating drafts", async () => {
    await assert.rejects(
      createDraftRequirement({
        userId: memberUserId,
        companyId,
        body: validForm,
      }),
    );
  });

  it("creates, publishes, and freezes pricing snapshot", async () => {
    const draft = await createDraftRequirement({
      userId: adminUserId,
      companyId,
      body: validForm,
    });
    assert.equal(draft.status, "DRAFT");
    assert.equal(draft.clientBudgetInr, "72000.50");

    const published = await publishRequirement({
      userId: adminUserId,
      companyId,
      requirementId: draft.id,
      expectedVersion: draft.version,
    });
    assert.equal(published.status, "PUBLISHED");
    assert.ok(published.publishedAt);

    const row = await prisma.loadRequirement.findUniqueOrThrow({
      where: { id: draft.id },
      include: { pricingSnapshot: true },
    });
    assert.ok(row.pricingSnapshot);
    assert.equal(row.pricingSnapshot!.markupRate.toString(), "0.12");

    await prisma.pricingPolicyVersion.create({
      data: {
        versionLabel: `phase3-new-${suffix}`,
        markupRate: new Decimal("0.25"),
        effectiveFrom: new Date(Date.now() + 60_000),
      },
    });

    const republish = await publishRequirement({
      userId: adminUserId,
      companyId,
      requirementId: draft.id,
    });
    assert.equal(republish.status, "PUBLISHED");

    const afterPolicyChange = await prisma.loadRequirement.findUniqueOrThrow({
      where: { id: draft.id },
      include: { pricingSnapshot: true },
    });
    assert.equal(
      afterPolicyChange.pricingSnapshot!.markupRate.toString(),
      "0.12",
    );

    await prisma.pricingPolicyVersion.deleteMany({
      where: { versionLabel: `phase3-new-${suffix}` },
    });
  });

  it("enforces company isolation on detail reads", async () => {
    const draft = await createDraftRequirement({
      userId: adminUserId,
      companyId,
      body: { ...validForm, title: `Isolated ${suffix}` },
    });

    await assert.rejects(
      getClientRequirementDetail({
        userId: adminUserId,
        companyId: otherCompanyId,
        requirementId: draft.id,
        includeClientBudget: true,
      }),
    );
  });

  it("rejects stale concurrent updates", async () => {
    const draft = await createDraftRequirement({
      userId: adminUserId,
      companyId,
      body: { ...validForm, title: `Concurrent ${suffix}` },
    });

    await updateDraftRequirement({
      userId: adminUserId,
      companyId,
      requirementId: draft.id,
      body: {
        expectedVersion: draft.version,
        title: "Updated title for concurrency",
      },
    });

    await assert.rejects(
      updateDraftRequirement({
        userId: adminUserId,
        companyId,
        requirementId: draft.id,
        body: {
          expectedVersion: draft.version,
          title: "Stale update",
        },
      }),
    );
  });

  it("records cancellation audit trail", async () => {
    const draft = await createDraftRequirement({
      userId: adminUserId,
      companyId,
      body: { ...validForm, title: `Cancel me ${suffix}` },
    });

    const cancelled = await cancelRequirement({
      userId: adminUserId,
      companyId,
      requirementId: draft.id,
      reason: "Plans changed",
    });
    assert.equal(cancelled.status, "CANCELLED");

    const events = await prisma.auditEvent.findMany({
      where: { entityId: draft.id, action: "CANCELLED" },
    });
    assert.ok(events.length >= 1);
  });
});
