import { listVendorBidsForCompany } from "@/lib/bids/service";
import { vendorBidsListQuerySchema } from "@/lib/bids/validation";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";

export async function GET(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const url = new URL(request.url);
    const query = vendorBidsListQuerySchema.parse(Object.fromEntries(url.searchParams));
    const result = await listVendorBidsForCompany({
      userId,
      vendorCompanyId: companyId,
      query,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}