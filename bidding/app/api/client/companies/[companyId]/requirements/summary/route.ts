import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getClientDashboardSummary } from "@/lib/client-requirements/service";
import { requireRouteSession } from "@/lib/client-requirements/route-context";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const summary = await getClientDashboardSummary({ userId, companyId });
    return jsonOk(summary);
  } catch (error) {
    return jsonError(error);
  }
}
