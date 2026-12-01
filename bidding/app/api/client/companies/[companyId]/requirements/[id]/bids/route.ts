import { jsonError, jsonOk } from "@/lib/api/json-route";
import { listClientBidsForRequirement } from "@/lib/bids/service";
import { clientBidsListQuerySchema } from "@/lib/bids/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function GET(
  request: Request,
  context: { params: Promise<{ companyId: string; id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, id } = await context.params;
    const url = new URL(request.url);
    const query = clientBidsListQuerySchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
    });
    const result = await listClientBidsForRequirement({
      userId,
      clientCompanyId: companyId,
      requirementId: id,
      query,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
