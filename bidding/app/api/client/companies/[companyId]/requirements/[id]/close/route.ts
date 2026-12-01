import { jsonError, jsonOk } from "@/lib/api/json-route";
import { closeRequirement } from "@/lib/client-requirements/service";
import { requireRouteSession } from "@/lib/client-requirements/route-context";

export async function POST(
  _request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const detail = await closeRequirement({
      userId,
      companyId,
      requirementId: id,
    });
    return jsonOk(detail);
  } catch (error) {
    return jsonError(error);
  }
}
