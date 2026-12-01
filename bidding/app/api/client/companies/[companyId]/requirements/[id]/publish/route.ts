import { jsonError, jsonOk } from "@/lib/api/json-route";
import { publishRequirement } from "@/lib/client-requirements/service";
import { publishRequirementBodySchema } from "@/lib/client-requirements/validation-server";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    let raw: unknown = undefined;
    const contentLength = request.headers.get("content-length");
    if (contentLength && contentLength !== "0") {
      raw = await request.json();
    }
    const body = publishRequirementBodySchema.parse(raw);
    const detail = await publishRequirement({
      userId,
      companyId,
      requirementId: id,
      expectedVersion: body?.expectedVersion,
    });
    return jsonOk(detail);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
