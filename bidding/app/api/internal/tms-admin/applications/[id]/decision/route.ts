import type { OnboardingStatus } from "@prisma/client";

import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  assertTmsAdminRequest,
  assertTmsAdminRole,
} from "@/lib/tms-admin/auth";
import { decideOnboardingApplication } from "@/lib/tms-admin/onboarding-review";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = assertTmsAdminRequest(request);
    assertTmsAdminRole(actor);
    const { id } = await context.params;
    const body = (await request.json()) as {
      decision?: "APPROVED" | "REJECTED" | "ADDITIONAL_INFO_REQUESTED";
      reason?: string;
      expectedStatus?: OnboardingStatus;
    };
    if (!body.decision || !body.expectedStatus) {
      throw new Error("decision and expectedStatus required");
    }
    const result = await decideOnboardingApplication({
      applicationId: id,
      decision: body.decision,
      reason: body.reason,
      expectedStatus: body.expectedStatus,
      actor,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
