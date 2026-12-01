import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import {
  createVendorVehicle,
  listVendorVehicles,
} from "@/lib/vendor/fleet-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const items = await listVendorVehicles({ userId, companyId });
    return jsonOk({ items });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const body = await request.json();
    const vehicle = await createVendorVehicle({
      userId,
      companyId,
      body,
    });
    return jsonOk(vehicle, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
