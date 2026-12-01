import { jsonError, jsonOk } from "@/lib/api/json-route";
import { awardRequirementToBid } from "@/lib/bids/award-service";
import { awardRequirementBodySchema } from "@/lib/bids/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const body = awardRequirementBodySchema.parse(await request.json());
    const result = await awardRequirementToBid({
      userId,
      clientCompanyId: companyId,
      requirementId: id,
      bidId: body.bidId,
      idempotencyKey: body.idempotencyKey,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
