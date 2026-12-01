import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { vendorTmsTripDetail } from "@/lib/vendor/tms-bff";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string; tripId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, tripId } = await context.params;
    const data = await vendorTmsTripDetail({ userId, companyId, tripId });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
