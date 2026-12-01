import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getClientBidNegotiation } from "@/lib/bids/service";
import { requireRouteSession } from "@/lib/client-requirements/route-context";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string; bidId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, bidId } = await context.params;
    const result = await getClientBidNegotiation({
      userId,
      clientCompanyId: companyId,
      bidId,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
