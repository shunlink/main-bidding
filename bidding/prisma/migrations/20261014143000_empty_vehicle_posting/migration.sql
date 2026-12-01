-- CreateTable
CREATE TABLE "EmptyVehiclePosting" (
    "id" TEXT NOT NULL,
    "vendorCompanyId" TEXT NOT NULL,
    "currentLocation" TEXT NOT NULL,
    "preferredDestination" TEXT,
    "vehicleType" TEXT NOT NULL,
    "availableDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmptyVehiclePosting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EmptyVehiclePosting_vendorCompanyId_idx" ON "EmptyVehiclePosting"("vendorCompanyId");

-- CreateIndex
CREATE INDEX "EmptyVehiclePosting_createdAt_idx" ON "EmptyVehiclePosting"("createdAt" DESC);

-- AddForeignKey
ALTER TABLE "EmptyVehiclePosting" ADD CONSTRAINT "EmptyVehiclePosting_vendorCompanyId_fkey" FOREIGN KEY ("vendorCompanyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
