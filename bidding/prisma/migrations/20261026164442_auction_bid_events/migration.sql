-- CreateTable
CREATE TABLE "AuctionBidEvent" (
    "id" TEXT NOT NULL,
    "auctionId" TEXT NOT NULL,
    "bidId" TEXT NOT NULL,
    "vendorCompanyId" TEXT NOT NULL,
    "bidAmount" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuctionBidEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuctionBidEvent_auctionId_createdAt_idx" ON "AuctionBidEvent"("auctionId", "createdAt");

-- CreateIndex
CREATE INDEX "AuctionBidEvent_bidId_createdAt_idx" ON "AuctionBidEvent"("bidId", "createdAt");

-- AddForeignKey
ALTER TABLE "AuctionBidEvent" ADD CONSTRAINT "AuctionBidEvent_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuctionBidEvent" ADD CONSTRAINT "AuctionBidEvent_bidId_fkey" FOREIGN KEY ("bidId") REFERENCES "Bid"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuctionBidEvent" ADD CONSTRAINT "AuctionBidEvent_vendorCompanyId_fkey" FOREIGN KEY ("vendorCompanyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
