import { jsonError, jsonOk } from "@/lib/api/json-route";
import { listPublicEmptyVehicles } from "@/lib/empty-vehicles/service";

export async function GET() {
  try {
    const items = await listPublicEmptyVehicles();
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}
