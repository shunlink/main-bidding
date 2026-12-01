-- Structured bank details on Company for onboarding → TMS sync
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankAccountHolder" TEXT;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankName" TEXT;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankAccountNumber" TEXT;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankIfsc" TEXT;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankBranch" TEXT;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "bankUpiId" TEXT;
