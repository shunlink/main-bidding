/** HttpOnly cookie set when the user opts out via the temporary verify-page toggle. */
export const EMAIL_VERIFICATION_BYPASS_COOKIE = "bidding_skip_email_verify";

export function isEmailVerificationBypassUiEnabled(): boolean {
  return process.env.BIDDING_ALLOW_EMAIL_VERIFICATION_BYPASS === "true";
}

/** Global enforcement (set BIDDING_REQUIRE_EMAIL_VERIFICATION=false to disable for all users). */
export function isEmailVerificationGloballyRequired(): boolean {
  return process.env.BIDDING_REQUIRE_EMAIL_VERIFICATION !== "false";
}

export function isEmailVerificationRequired(skipBypassCookie = false): boolean {
  if (!isEmailVerificationGloballyRequired()) {
    return false;
  }
  if (isEmailVerificationBypassUiEnabled() && skipBypassCookie) {
    return false;
  }
  return true;
}

export function mustVerifyEmail(
  emailVerified: boolean,
  skipBypassCookie = false,
): boolean {
  if (!isEmailVerificationRequired(skipBypassCookie)) {
    return false;
  }
  return !emailVerified;
}

export function readEmailVerificationBypassFromCookieValue(
  value: string | undefined,
): boolean {
  return value === "1";
}
