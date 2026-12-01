import { jsonError, jsonOk } from "@/lib/api/json-route";
import { counterVendorOffer } from "@/lib/bids/negotiation-service";
import { counterVendorBidBodySchema } from "@/lib/bids/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; bidId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, bidId } = await context.params;
    const body = counterVendorBidBodySchema.parse(await request.json());
    const result = await counterVendorOffer({
      userId,
      vendorCompanyId: companyId,
      bidId,
      vendorPriceInr: body.vendorPriceInr,
      expectedLatestOfferId: body.expectedLatestOfferId,
      idempotencyKey: body.idempotencyKey,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
