import { cookies } from "next/headers";

import { EmailVerificationBypassToggle } from "@/components/auth/email-verification-bypass-toggle";
import { VerifyContactPanel } from "@/components/auth/verify-contact-panel";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";
import {
  EMAIL_VERIFICATION_BYPASS_COOKIE,
  isEmailVerificationBypassUiEnabled,
  readEmailVerificationBypassFromCookieValue,
} from "@/lib/authorization/email-verification-policy";

export default async function VerifyPage() {
  const { access } = await enforceRouteAccess("verify");
  const cookieStore = await cookies();
  const bypassActive = readEmailVerificationBypassFromCookieValue(
    cookieStore.get(EMAIL_VERIFICATION_BYPASS_COOKIE)?.value,
  );
  const showBypassToggle = isEmailVerificationBypassUiEnabled();

  return (
    <BiddingAppShell
      route="verify"
      pathname="/verify"
      title="Verify your email"
      description="Confirm your work email to continue. Mobile verification is optional for now."
    >
      <div className="mx-auto max-w-3xl space-y-6">
        {showBypassToggle ? (
          <EmailVerificationBypassToggle initialSkip={bypassActive} />
        ) : null}
        <VerifyContactPanel
          initialEmailVerified={access!.emailVerified}
          initialPhoneVerified={access!.phoneVerified}
        />
      </div>
    </BiddingAppShell>
  );
}
