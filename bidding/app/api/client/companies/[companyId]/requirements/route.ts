import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  createDraftRequirement,
  listClientRequirements,
} from "@/lib/client-requirements/service";
import {
  createRequirementBodySchema,
  parseListQuery,
} from "@/lib/client-requirements/validation-server";
import { assertClientCanCreateLoad } from "@/lib/authorization/onboarding";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function GET(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const query = parseListQuery(new URL(request.url).searchParams);
    const result = await listClientRequirements({
      userId,
      companyId,
      query,
      includeClientBudget: true,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    await assertClientCanCreateLoad({ userId, companyId });
    const body = createRequirementBodySchema.parse(await request.json());
    const detail = await createDraftRequirement({
      userId,
      companyId,
      body,
    });
    return jsonOk(detail, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
