import { jsonError, jsonOk } from "@/lib/api/json-route";
import { listActiveAdminRequirements } from "@/lib/auction/admin-service";
import { requireAdminAccess } from "@/lib/authorization/platform-operator";

export async function GET(request: Request) {
  try {
    await requireAdminAccess(request);
    const result = await listActiveAdminRequirements();
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
