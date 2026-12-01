import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { vendorTmsPaymentsSummary } from "@/lib/vendor/tms-bff";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const data = await vendorTmsPaymentsSummary({ userId, companyId });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
