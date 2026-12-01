import { jsonError, jsonOk } from "@/lib/api/json-route";
import { cancelRequirement } from "@/lib/client-requirements/service";
import { cancelRequirementBodySchema } from "@/lib/client-requirements/validation-server";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const raw =
      request.headers.get("content-length") === "0"
        ? undefined
        : await request.json();
    const body = cancelRequirementBodySchema.parse(raw);
    const detail = await cancelRequirement({
      userId,
      companyId,
      requirementId: id,
      reason: body?.reason,
    });
    return jsonOk(detail);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
