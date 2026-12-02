import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { auth, signOut } from "@/lib/auth";
import {
  type BiddingAccess,
  getBiddingAccess,
} from "@/lib/authorization/bidding-access";
import {
  EMAIL_VERIFICATION_BYPASS_COOKIE,
  readEmailVerificationBypassFromCookieValue,
} from "@/lib/authorization/email-verification-policy";

export type BiddingRouteKind =
  | "guest"
  | "home"
  | "authenticated"
  | "dashboard"
  | "verify"
  | "onboarding"
  | "client"
  | "vendor";

async function resolveBiddingAccess(
  userId: string,
): Promise<BiddingAccess | null> {
  const cookieStore = await cookies();
  const skipBypass = readEmailVerificationBypassFromCookieValue(
    cookieStore.get(EMAIL_VERIFICATION_BYPASS_COOKIE)?.value,
  );
  return getBiddingAccess(userId, { skipEmailVerificationBypass: skipBypass });
}

/** Session cookie points at a user row that no longer exists (e.g. after DB reset). */
async function clearStaleSessionIfNeeded(
  userId: string | undefined,
  access: BiddingAccess | null,
): Promise<void> {
  if (userId && !access) {
    await signOut({ redirect: false });
  }
}

export async function enforceRouteAccess(
  kind: BiddingRouteKind,
): Promise<{ access: BiddingAccess | null }> {
  const session = await auth();
  const userId = session?.user?.id;

  if (kind === "guest") {
    if (userId) {
      const access = await resolveBiddingAccess(userId);
      await clearStaleSessionIfNeeded(userId, access);
      if (access) {
        redirect(access.homePath);
      }
    }
    return { access: null };
  }

  if (kind === "home") {
    if (userId) {
      const access = await resolveBiddingAccess(userId);
      await clearStaleSessionIfNeeded(userId, access);
      if (access) {
        redirect(access.homePath);
      }
    }
    redirect("/client");
  }

  if (!userId) {
    if (kind === "vendor") {
      redirect("/vendor");
    }
    if (kind === "client") {
      redirect("/client");
    }
    redirect("/client");
  }

  const access = await resolveBiddingAccess(userId);
  await clearStaleSessionIfNeeded(userId, access);
  if (!access) {
    redirect("/client");
  }

  switch (kind) {
    case "verify":
      if (!access.needsVerify) {
        redirect(access.homePath);
      }
      break;
    case "onboarding":
      if (!access.needsOnboarding) {
        redirect(access.homePath);
      }
      break;
    case "client":
      if (!access.hasClient) {
        redirect(access.homePath);
      }
      if (access.portal === "vendor") {
        redirect("/vendor/dashboard");
      }
      break;
    case "vendor":
      if (!access.hasVendor) {
        redirect(access.homePath);
      }
      if (access.portal === "client") {
        redirect("/client/dashboard");
      }
      break;
    case "dashboard":
      if (access.portal !== "both" && access.homePath !== "/dashboard") {
        redirect(access.homePath);
      }
      break;
    case "authenticated":
      break;
    default:
      break;
  }

  return { access };
}
