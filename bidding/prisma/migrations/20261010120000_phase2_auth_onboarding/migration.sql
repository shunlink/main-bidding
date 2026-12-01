-- Phase 2: authentication, verification, onboarding extensions

-- CreateEnum
CREATE TYPE "VerificationPurpose" AS ENUM ('EMAIL_VERIFY', 'MOBILE_VERIFY', 'PASSWORD_RESET');
CREATE TYPE "VerificationChannel" AS ENUM ('EMAIL', 'MOBILE');
CREATE TYPE "OnboardingDecisionType" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED', 'ADDITIONAL_INFO_REQUESTED');

-- AlterEnum
ALTER TYPE "OnboardingStatus" ADD VALUE 'ADDITIONAL_INFO_REQUESTED';

-- AlterTable User
ALTER TABLE "User" ADD COLUMN "phone" TEXT,
ADD COLUMN "phoneVerified" TIMESTAMP(3);

CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- AlterTable Company
ALTER TABLE "Company" ADD COLUMN "pan" TEXT,
ADD COLUMN "isGstRegistered" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "contactEmail" TEXT,
ADD COLUMN "contactPhone" TEXT,
ADD COLUMN "registeredAddress" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "state" TEXT,
ADD COLUMN "pincode" TEXT;

-- AlterTable OnboardingApplication
ALTER TABLE "OnboardingApplication" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "adminMessage" TEXT,
ADD COLUMN "snapshot" JSONB;

-- CreateTable OnboardingDecision
CREATE TABLE "OnboardingDecision" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "decision" "OnboardingDecisionType" NOT NULL,
    "reason" TEXT,
    "actorUserId" TEXT,
    "tmsActorEmail" TEXT,
    "previousStatus" "OnboardingStatus" NOT NULL,
    "newStatus" "OnboardingStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OnboardingDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable VerificationChallenge
CREATE TABLE "VerificationChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" "VerificationPurpose" NOT NULL,
    "channel" "VerificationChannel" NOT NULL,
    "destinationNormalized" TEXT NOT NULL,
    "otpHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "supersededAt" TIMESTAMP(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "lastAttemptAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable PasswordResetSession
CREATE TABLE "PasswordResetSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PasswordResetSession_challengeId_key" ON "PasswordResetSession"("challengeId");
CREATE UNIQUE INDEX "PasswordResetSession_tokenHash_key" ON "PasswordResetSession"("tokenHash");
CREATE INDEX "PasswordResetSession_userId_idx" ON "PasswordResetSession"("userId");

CREATE INDEX "OnboardingDecision_applicationId_createdAt_idx" ON "OnboardingDecision"("applicationId", "createdAt");

CREATE INDEX "VerificationChallenge_userId_purpose_channel_idx" ON "VerificationChallenge"("userId", "purpose", "channel");
CREATE INDEX "VerificationChallenge_destinationNormalized_purpose_idx" ON "VerificationChallenge"("destinationNormalized", "purpose");

ALTER TABLE "OnboardingDecision" ADD CONSTRAINT "OnboardingDecision_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "OnboardingApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VerificationChallenge" ADD CONSTRAINT "VerificationChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PasswordResetSession" ADD CONSTRAINT "PasswordResetSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PasswordResetSession" ADD CONSTRAINT "PasswordResetSession_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "VerificationChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
