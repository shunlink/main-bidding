import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { listPublishedRequirementsForVendor } from "@/lib/vendor/discovery-service";
import { parseDiscoveryListQuery } from "@/lib/vendor/validation";

export async function GET(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const query = parseDiscoveryListQuery(new URL(request.url).searchParams);
    const result = await listPublishedRequirementsForVendor({
      userId,
      companyId,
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
