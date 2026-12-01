import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { clientTmsPayments } from "@/lib/client/tms-bff";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const data = await clientTmsPayments({ userId, companyId });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
