import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getVendorBidForRequirement } from "@/lib/bids/service";
import { requireRouteSession } from "@/lib/client-requirements/route-context";

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ companyId: string; requirementId: string }>;
  },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, requirementId } = await context.params;
    const result = await getVendorBidForRequirement({
      userId,
      vendorCompanyId: companyId,
      requirementId,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
