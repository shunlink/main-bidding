import { jsonError, jsonOk } from "@/lib/api/json-route";
import { submitVendorBid as submitAuctionVendorBid } from "@/lib/auction/vendor-service";
import { assertVendorCanParticipateOnLoads } from "@/lib/authorization/onboarding";
import { parseAndValidateVendorFreightPrice } from "@/lib/bids/pricing-context";
import { submitVendorBid } from "@/lib/bids/service";
import { submitVendorBidBodySchema } from "@/lib/bids/validation";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { prisma } from "@/lib/db";

export async function POST(
  request: Request,
  context: {
    params: Promise<{ companyId: string; requirementId: string }>;
  },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, requirementId } = await context.params;
    await assertVendorCanParticipateOnLoads({ userId, companyId });
    const body = submitVendorBidBodySchema.parse(await request.json());

    const requirement = await prisma.loadRequirement.findUnique({
      where: { id: requirementId },
      include: { auction: true },
    });

    if (
      requirement?.status === "AUCTION_LIVE" &&
      requirement.auction?.status === "LIVE"
    ) {
      const bidAmount = parseAndValidateVendorFreightPrice(body.vendorPriceInr);
      const auctionResult = await submitAuctionVendorBid({
        userId,
        auctionId: requirement.auction.id,
        vendorCompanyId: companyId,
        bidAmount: bidAmount.toNumber(),
      });
      return jsonOk({ mode: "auction", ...auctionResult });
    }

    const result = await submitVendorBid({
      userId,
      vendorCompanyId: companyId,
      requirementId,
      vendorPriceInr: body.vendorPriceInr,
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
