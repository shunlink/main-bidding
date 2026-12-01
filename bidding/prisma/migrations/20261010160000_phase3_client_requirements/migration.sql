-- CreateEnum
CREATE TYPE "QuantityUnit" AS ENUM ('MT', 'UNITS', 'TRIPS');

-- CreateEnum
CREATE TYPE "RequirementVehicleType" AS ENUM ('OPEN_BODY', 'CONTAINER', 'TRAILER', 'TANKER', 'REFRIGERATED', 'OTHER');

-- AlterTable
ALTER TABLE "LoadRequirement" ADD COLUMN     "createdByUserId" TEXT,
ADD COLUMN     "routeDetails" JSONB NOT NULL DEFAULT '{"pickup":{"label":"TBD"},"destination":{"label":"TBD"}}',
ADD COLUMN     "timing" JSONB NOT NULL DEFAULT '{"pickupAt":"1970-01-01T00:00:00.000Z"}',
ADD COLUMN     "materialDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "quantity" DECIMAL(14,3) NOT NULL DEFAULT 1,
ADD COLUMN     "quantityUnit" "QuantityUnit" NOT NULL DEFAULT 'MT',
ADD COLUMN     "vehicleType" "RequirementVehicleType" NOT NULL DEFAULT 'OPEN_BODY',
ADD COLUMN     "vehicleRequirements" VARCHAR(500) NOT NULL DEFAULT '',
ADD COLUMN     "additionalInstructions" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- Backfill summaries for legacy rows
UPDATE "LoadRequirement"
SET "originSummary" = COALESCE("originSummary", 'TBD'),
    "destinationSummary" = COALESCE("destinationSummary", 'TBD')
WHERE "originSummary" IS NULL OR "destinationSummary" IS NULL;

ALTER TABLE "LoadRequirement" ALTER COLUMN "originSummary" SET NOT NULL;
ALTER TABLE "LoadRequirement" ALTER COLUMN "destinationSummary" SET NOT NULL;

ALTER TABLE "LoadRequirement" ALTER COLUMN "routeDetails" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "timing" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "materialDescription" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "quantity" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "quantityUnit" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "vehicleType" DROP DEFAULT;
ALTER TABLE "LoadRequirement" ALTER COLUMN "vehicleRequirements" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "LoadRequirement_clientCompanyId_updatedAt_idx" ON "LoadRequirement"("clientCompanyId", "updatedAt");

-- CreateIndex
CREATE INDEX "LoadRequirement_vehicleType_idx" ON "LoadRequirement"("vehicleType");

-- AddForeignKey
ALTER TABLE "LoadRequirement" ADD CONSTRAINT "LoadRequirement_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
