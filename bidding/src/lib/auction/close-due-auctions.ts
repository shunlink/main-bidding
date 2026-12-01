import { isAuctionPastClose } from "@/lib/auction/auction-close-schedule";
import { prisma } from "@/lib/db";

export type CloseDueAuctionsResult = {
  closed: string[];
};

export async function tryCloseAuctionIfDue(auctionId: string): Promise<boolean> {
  const auction = await prisma.auction.findUnique({
    where: { id: auctionId },
    select: { id: true, status: true, scheduledCloseAt: true },
  });
  if (!auction || !isAuctionPastClose(auction)) {
    return false;
  }
  const { closeAuction } = await import("@/lib/auction/admin-service");
  await closeAuction(auction.id);
  return true;
}

export async function closeDueAuctions(input?: {
  limit?: number;
}): Promise<CloseDueAuctionsResult> {
  const limit = input?.limit ?? 50;
  const now = new Date();
  const due = await prisma.auction.findMany({
    where: {
      status: "LIVE",
      scheduledCloseAt: { not: null, lte: now },
    },
    select: { id: true },
    take: limit,
    orderBy: { scheduledCloseAt: "asc" },
  });

  const closed: string[] = [];
  const { closeAuction } = await import("@/lib/auction/admin-service");
  for (const row of due) {
    try {
      await closeAuction(row.id);
      closed.push(row.id);
    } catch {
      // Another worker may have closed it; continue.
    }
  }
  return { closed };
}