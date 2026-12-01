-- Reverse auction enums/tables, mock vendor flags, and auction-linked bids.

-- CreateEnum
CREATE TYPE "AuctionStatus" AS ENUM ('LIVE', 'CLOSED');

-- AlterEnum
ALTER TYPE "LoadRequirementStatus" ADD VALUE IF NOT EXISTS 'AUCTION_LIVE';
ALTER TYPE "LoadRequirementStatus" ADD VALUE IF NOT EXISTS 'AUCTION_CLOSED';
ALTER TYPE "LoadRequirementStatus" ADD VALUE IF NOT EXISTS 'CURATED';
ALTER TYPE "LoadRequirementStatus" ADD VALUE IF NOT EXISTS 'INDENT_CREATED';

-- AlterTable
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "auctionId" TEXT;
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "bidAmount" DECIMAL(14,2) NOT NULL DEFAULT 0;
ALTER TABLE "Bid" ADD COLUMN IF NOT EXISTS "isMockBid" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Bid" ALTER COLUMN "loadRequirementId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "isMock" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE IF NOT EXISTS "Auction" (
    "id" TEXT NOT NULL,
    "loadRequirementId" TEXT,
    "status" "AuctionStatus" NOT NULL DEFAULT 'LIVE',
    "currentLowestPrice" DECIMAL(14,2),
    "version" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Auction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CuratedQuote" (
    "id" TEXT NOT NULL,
    "auctionId" TEXT NOT NULL,
    "vendorCompanyId" TEXT NOT NULL,
    "vendorPrice" DECIMAL(14,2) NOT NULL,
    "clientPrice" DECIMAL(14,2) NOT NULL,
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "penaltyAccepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CuratedQuote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Auction_loadRequirementId_key" ON "Auction"("loadRequirementId");
CREATE INDEX IF NOT EXISTS "Auction_status_idx" ON "Auction"("status");
CREATE INDEX IF NOT EXISTS "CuratedQuote_auctionId_idx" ON "CuratedQuote"("auctionId");
CREATE INDEX IF NOT EXISTS "CuratedQuote_auctionId_isSelected_idx" ON "CuratedQuote"("auctionId", "isSelected");
CREATE INDEX IF NOT EXISTS "CuratedQuote_vendorCompanyId_idx" ON "CuratedQuote"("vendorCompanyId");
CREATE INDEX IF NOT EXISTS "Bid_auctionId_status_idx" ON "Bid"("auctionId", "status");
CREATE INDEX IF NOT EXISTS "Bid_isMockBid_idx" ON "Bid"("isMockBid");
CREATE UNIQUE INDEX IF NOT EXISTS "Bid_auctionId_vendorCompanyId_key" ON "Bid"("auctionId", "vendorCompanyId");
CREATE INDEX IF NOT EXISTS "Company_isMock_idx" ON "Company"("isMock");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "Auction" ADD CONSTRAINT "Auction_loadRequirementId_fkey" FOREIGN KEY ("loadRequirementId") REFERENCES "LoadRequirement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "CuratedQuote" ADD CONSTRAINT "CuratedQuote_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "CuratedQuote" ADD CONSTRAINT "CuratedQuote_vendorCompanyId_fkey" FOREIGN KEY ("vendorCompanyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "Bid" ADD CONSTRAINT "Bid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "Auction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
