/**
 * Read-only checklist: prints succeeded TripLink handoffs from the bidding DB.
 * Does not call TMS or replay outbox events.
 */
import { prisma } from "../src/lib/db";

const links = await prisma.tripLink.findMany({
  where: { handoffStatus: "SUCCEEDED" },
  orderBy: { updatedAt: "desc" },
  select: {
    loadRequirementId: true,
    bidId: true,
    idempotencyKey: true,
    tmsIndentId: true,
    tmsIndentNumber: true,
    handoffStatus: true,
  },
});

console.log("Succeeded TripLink handoffs (verify each indent in TMS read-only):\n");
for (const link of links) {
  console.log(JSON.stringify(link, null, 2));
  console.log(
    "  → TMS: locate indent by id/number; confirm idempotencyKey and BIDDING source.\n",
  );
}

await prisma.$disconnect();

if (links.length === 0) {
  console.log("(none)");
}
