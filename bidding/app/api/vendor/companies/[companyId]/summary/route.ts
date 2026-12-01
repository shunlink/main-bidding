import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { getVendorDashboardSummary } from "@/lib/vendor/dashboard-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const summary = await getVendorDashboardSummary({ userId, companyId });
    return jsonOk(summary);
  } catch (error) {
    return jsonError(error);
  }
}
