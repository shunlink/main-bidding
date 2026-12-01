import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { getPublishedRequirementForVendor } from "@/lib/vendor/discovery-service";

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ companyId: string; requirementId: string }>;
  },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, requirementId } = await context.params;
    const detail = await getPublishedRequirementForVendor({
      userId,
      companyId,
      requirementId,
    });
    return jsonOk(detail);
  } catch (error) {
    return jsonError(error);
  }
}
