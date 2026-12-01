-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "auctionStartedAt" TIMESTAMP(3),
ADD COLUMN     "scheduledCloseAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Auction_status_scheduledCloseAt_idx" ON "Auction"("status", "scheduledCloseAt");
