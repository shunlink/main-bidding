import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getAdminRequirementById } from "@/lib/auction/admin-service";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";

/**
 * Single requirement row for TMS auction desk detail (same shape as one entry from
 * GET /api/admin/requirements/active).
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminAccess(request);
    const { id } = await context.params;
    const result = await getAdminRequirementById(id);
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
