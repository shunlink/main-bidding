import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getVendorOpeningBidHint } from "@/lib/auction/opening-bid-hint";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { AppError } from "@/lib/security/errors";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { id: auctionId } = await context.params;
    const vendorCompanyId = new URL(request.url).searchParams
      .get("vendorCompanyId")
      ?.trim();

    if (!vendorCompanyId) {
      throw new AppError("vendorCompanyId query parameter is required.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        expose: true,
      });
    }

    const result = await getVendorOpeningBidHint({
      userId,
      auctionId,
      vendorCompanyId,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}