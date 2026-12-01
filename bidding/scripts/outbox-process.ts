import { prisma } from "../src/lib/db";
import { processOutboxBatch } from "../src/lib/integration/outbox-processor";

const result = await processOutboxBatch();
console.log(JSON.stringify(result, null, 2));

if (result.pending > 0 || result.failed > 0) {
  const stuck = await prisma.outboxEvent.findMany({
    where: { status: { in: ["PENDING", "FAILED"] } },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: {
      id: true,
      eventType: true,
      status: true,
      retryCount: true,
      lastError: true,
    },
  });
  if (stuck.length > 0) {
    console.error("Outbox items needing attention:");
    console.error(JSON.stringify(stuck, null, 2));
  }
}

await prisma.$disconnect();

if (result.errors.length > 0) {
  process.exitCode = 1;
}
