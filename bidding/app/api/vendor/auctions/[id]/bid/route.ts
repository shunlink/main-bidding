import { jsonError, jsonOk } from "@/lib/api/json-route";
import { submitVendorBid } from "@/lib/auction/vendor-service";
import { vendorAuctionBidBodySchema } from "@/lib/auction/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { id: auctionId } = await context.params;
    const body = vendorAuctionBidBodySchema.parse(await request.json());
    const result = await submitVendorBid({
      userId,
      auctionId,
      vendorCompanyId: body.vendorCompanyId,
      bidAmount: body.bidAmount,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
