/**
 * Enqueue TMS onboarding sync for ACTIVE companies missing tmsClientId/tmsVendorId.
 * Usage: npx tsx scripts/replay-onboarding-tms-sync.ts
 */
import { prisma } from "../src/lib/db";
import { enqueueOnboardingApprovedSync } from "../src/lib/integration/outbox-processor";

const applications = await prisma.onboardingApplication.findMany({
  where: { status: "APPROVED" },
  include: { company: true },
});

let enqueued = 0;
for (const app of applications) {
  const needsClient = app.kind === "CLIENT" && !app.company.tmsClientId;
  const needsVendor = app.kind === "VENDOR" && !app.company.tmsVendorId;
  if (!needsClient && !needsVendor) continue;
  if (app.company.status !== "ACTIVE") continue;
  await enqueueOnboardingApprovedSync({
    applicationId: app.id,
    companyId: app.companyId,
  });
  enqueued += 1;
  console.log(`Enqueued onboarding sync for application ${app.id}`);
}

console.log(`Done. Enqueued ${enqueued} event(s). Run outbox processor next.`);
