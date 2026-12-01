import { jsonError, jsonOk } from "@/lib/api/json-route";
import { listAdminAuctionBids } from "@/lib/auction/bid-history-service";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";

/**
 * Admin bid history for charts and tables.
 * Protected by dual-auth: TMS integration secret (Bearer / x-tms-integration-secret)
 * or platform-operator session — see requireAdminAccess.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminAccess(request);
    const { id } = await context.params;
    const afterEventId = new URL(request.url).searchParams.get("afterEventId");
    const result = await listAdminAuctionBids(id, { afterEventId });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
