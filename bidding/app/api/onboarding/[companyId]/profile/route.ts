import type { OnboardingKind } from "@prisma/client";

import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { updateOnboardingDraft } from "@/lib/onboarding/service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const { companyId } = await context.params;
    const body = (await request.json()) as {
      kind?: OnboardingKind;
      profile?: unknown;
    };
    if (!body.kind) {
      throw new Error("kind required");
    }
    await updateOnboardingDraft({
      userId,
      companyId,
      kind: body.kind,
      profile: body.profile,
    });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
