import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { getOnboardingStatusForUser } from "@/lib/onboarding/service";

export async function GET() {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const statuses = await getOnboardingStatusForUser(userId);
    return jsonOk({ memberships: statuses });
  } catch (error) {
    return jsonError(error);
  }
}
