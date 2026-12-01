-- Drop mock vendor / mock bid flags (organic bids only).
DROP INDEX IF EXISTS "Bid_isMockBid_idx";
DROP INDEX IF EXISTS "Company_isMock_idx";

ALTER TABLE "Bid" DROP COLUMN IF EXISTS "isMockBid";
ALTER TABLE "Company" DROP COLUMN IF EXISTS "isMock";
