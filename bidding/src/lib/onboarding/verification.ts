import type { CompanyStatus, OnboardingStatus } from "@prisma/client";

export const CLIENT_LOAD_CREATION_FORBIDDEN_MESSAGE =
  "You must complete onboarding and be verified by an admin before creating a load.";

export const VENDOR_LOAD_PARTICIPATION_FORBIDDEN_MESSAGE =
  "You must complete onboarding and be verified by an admin before posting capacity or bidding on loads.";

export const ONBOARDING_GATE_MESSAGE =
  "Please complete your onboarding profile and wait for Admin verification to create your first load.";

const PENDING_REVIEW_STATUSES: OnboardingStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
];

export function isCompanyVerifiedForOperations(
  companyStatus: CompanyStatus | string,
  applicationStatus: OnboardingStatus | string | null | undefined,
): boolean {
  return companyStatus === "ACTIVE" && applicationStatus === "APPROVED";
}

export function isOnboardingAwaitingAdminReview(
  applicationStatus: OnboardingStatus | string | null | undefined,
): boolean {
  if (!applicationStatus) return false;
  return PENDING_REVIEW_STATUSES.includes(applicationStatus as OnboardingStatus);
}

export function shouldOfferOnboardingLink(
  applicationStatus: OnboardingStatus | string | null | undefined,
): boolean {
  if (!applicationStatus) return true;
  return (
    applicationStatus === "DRAFT" ||
    applicationStatus === "ADDITIONAL_INFO_REQUESTED" ||
    applicationStatus === "REJECTED"
  );
}
