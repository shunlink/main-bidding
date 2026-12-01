import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  getClientRequirementDetail,
  updateDraftRequirement,
} from "@/lib/client-requirements/service";
import { updateRequirementBodySchema } from "@/lib/client-requirements/validation-server";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const detail = await getClientRequirementDetail({
      userId,
      companyId,
      requirementId: id,
      includeClientBudget: true,
    });
    return jsonOk(detail);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const body = updateRequirementBodySchema.parse(await request.json());
    const detail = await updateDraftRequirement({
      userId,
      companyId,
      requirementId: id,
      body,
    });
    return jsonOk(detail);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
