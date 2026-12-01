import { jsonError, jsonOk } from "@/lib/api/json-route";
import { assertTmsIntegrationSecretHeader } from "@/lib/integration/integration-auth";
import { applyTmsOnboardingDecision } from "@/lib/integration/tms-onboarding-decision";

export async function POST(request: Request) {
  try {
    assertTmsIntegrationSecretHeader(request);
    const body = (await request.json()) as unknown;
    const result = await applyTmsOnboardingDecision(body);
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
