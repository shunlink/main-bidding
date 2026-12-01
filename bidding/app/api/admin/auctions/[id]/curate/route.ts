import { jsonError, jsonOk } from "@/lib/api/json-route";
import { curateQuotes } from "@/lib/auction/admin-service";
import { curateQuotesBodySchema } from "@/lib/auction/validation";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";
import { zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminAccess(request);
    const { id: auctionId } = await context.params;
    const quotes = curateQuotesBodySchema.parse(await request.json());
    const result = await curateQuotes(auctionId, quotes);
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
