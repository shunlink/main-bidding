import type { OnboardingKind } from "@prisma/client";
import { cookies } from "next/headers";

import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  EMAIL_VERIFICATION_BYPASS_COOKIE,
  readEmailVerificationBypassFromCookieValue,
} from "@/lib/authorization/email-verification-policy";
import { requireUserId } from "@/lib/authorization/membership";
import { submitOnboardingApplication } from "@/lib/onboarding/service";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const { companyId } = await context.params;
    const body = (await request.json()) as { kind?: OnboardingKind };
    if (!body.kind) {
      throw new Error("kind required");
    }
    const cookieStore = await cookies();
    const skipBypass = readEmailVerificationBypassFromCookieValue(
      cookieStore.get(EMAIL_VERIFICATION_BYPASS_COOKIE)?.value,
    );
    const result = await submitOnboardingApplication({
      userId,
      companyId,
      kind: body.kind,
      skipEmailVerificationBypass: skipBypass,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
