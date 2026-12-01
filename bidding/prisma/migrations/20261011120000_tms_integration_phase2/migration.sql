-- AlterTable
ALTER TABLE "Company" ADD COLUMN "tmsClientId" TEXT,
ADD COLUMN "tmsVendorId" TEXT;

-- AlterTable
ALTER TABLE "TripLink" ADD COLUMN "tmsIndentId" TEXT,
ADD COLUMN "tmsIndentNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Company_tmsClientId_key" ON "Company"("tmsClientId");

-- CreateIndex
CREATE UNIQUE INDEX "Company_tmsVendorId_key" ON "Company"("tmsVendorId");
