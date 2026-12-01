import { jsonError, jsonOk } from "@/lib/api/json-route";
import { closeAuction } from "@/lib/auction/admin-service";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";
import { zodToAppError } from "@/lib/client-requirements/route-context";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminAccess(request);
    const { id } = await context.params;
    const result = await closeAuction(id);
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
