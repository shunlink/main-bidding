import type { MembershipKind } from "@prisma/client";

import { prisma } from "@/lib/db";
import { getActiveMemberships } from "@/lib/authorization/membership";
import {
  mustVerifyEmail,
} from "@/lib/authorization/email-verification-policy";
import { getOnboardingStatusForUser } from "@/lib/onboarding/service";

export type BiddingPortal = "none" | "client" | "vendor" | "both";

export type BiddingAccess = {
  userId: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  contactsVerified: boolean;
  hasClient: boolean;
  hasVendor: boolean;
  portal: BiddingPortal;
  clientApproved: boolean;
  vendorApproved: boolean;
  needsVerify: boolean;
  needsOnboarding: boolean;
  /** Post-login landing route (app-relative, no basePath prefix). */
  homePath: string;
};

function isMembershipApproved(
  kind: MembershipKind,
  onboarding: Awaited<ReturnType<typeof getOnboardingStatusForUser>>,
): boolean {
  return onboarding.some(
    (row) =>
      row.kind === kind &&
      row.application?.status === "APPROVED" &&
      row.companyStatus === "ACTIVE",
  );
}

export async function getBiddingAccess(
  userId: string,
  options?: { skipEmailVerificationBypass?: boolean },
): Promise<BiddingAccess | null> {
  const skipBypass = options?.skipEmailVerificationBypass ?? false;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true, phoneVerified: true },
  });
  if (!user) {
    return null;
  }

  const memberships = await getActiveMemberships(userId);
  const onboarding = await getOnboardingStatusForUser(userId);

  const hasClient = memberships.some((m) => m.kind === "CLIENT");
  const hasVendor = memberships.some((m) => m.kind === "VENDOR");

  let portal: BiddingPortal = "none";
  if (hasClient && hasVendor) {
    portal = "both";
  } else if (hasClient) {
    portal = "client";
  } else if (hasVendor) {
    portal = "vendor";
  }

  const emailVerified = Boolean(user.emailVerified);
  const phoneVerified = Boolean(user.phoneVerified);
  /** Email is required unless disabled via env or temporary bypass cookie. */
  const needsVerify = mustVerifyEmail(emailVerified, skipBypass);
  const contactsVerified = !needsVerify;

  const clientApproved = hasClient && isMembershipApproved("CLIENT", onboarding);
  const vendorApproved = hasVendor && isMembershipApproved("VENDOR", onboarding);

  const needsOnboarding = onboarding.some((row) => {
    if (!row.application) {
      return true;
    }
    return (
      row.application.status !== "APPROVED" || row.companyStatus !== "ACTIVE"
    );
  });

  let homePath = "/dashboard";
  if (needsVerify) {
    homePath = "/verify";
  } else if (needsOnboarding) {
    homePath = "/onboarding";
  } else if (portal === "vendor") {
    homePath = "/vendor/dashboard";
  } else if (portal === "client") {
    homePath = "/client/dashboard";
  }

  return {
    userId,
    emailVerified,
    phoneVerified,
    contactsVerified,
    hasClient,
    hasVendor,
    portal,
    clientApproved,
    vendorApproved,
    needsVerify,
    needsOnboarding,
    homePath,
  };
}
