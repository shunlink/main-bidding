-- Phase 5–6: award metadata and negotiation offer chain / idempotency

ALTER TABLE "LoadRequirement" ADD COLUMN "awardedBidId" TEXT;
ALTER TABLE "LoadRequirement" ADD COLUMN "awardedAt" TIMESTAMP(3);
ALTER TABLE "LoadRequirement" ADD COLUMN "awardedByUserId" TEXT;

ALTER TABLE "BidOffer" ADD COLUMN "priorOfferId" TEXT;
ALTER TABLE "BidOffer" ADD COLUMN "idempotencyKey" TEXT;

CREATE UNIQUE INDEX "BidOffer_idempotencyKey_key" ON "BidOffer"("idempotencyKey");

ALTER TABLE "LoadRequirement" ADD CONSTRAINT "LoadRequirement_awardedBidId_fkey" FOREIGN KEY ("awardedBidId") REFERENCES "Bid"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LoadRequirement" ADD CONSTRAINT "LoadRequirement_awardedByUserId_fkey" FOREIGN KEY ("awardedByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "BidOffer" ADD CONSTRAINT "BidOffer_priorOfferId_fkey" FOREIGN KEY ("priorOfferId") REFERENCES "BidOffer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
