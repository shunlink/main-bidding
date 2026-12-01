import { jsonError, jsonOk } from "@/lib/api/json-route";
import { acceptLatestOffer } from "@/lib/bids/negotiation-service";
import { acceptOfferBodySchema } from "@/lib/bids/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; bidId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, bidId } = await context.params;
    const body = acceptOfferBodySchema.parse(await request.json());
    const result = await acceptLatestOffer({
      userId,
      companyId,
      kind: "CLIENT",
      bidId,
      offerId: body.offerId,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
