import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import {
  getVendorVehicle,
  updateVendorVehicle,
} from "@/lib/vendor/fleet-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string; vehicleId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, vehicleId } = await context.params;
    const vehicle = await getVendorVehicle({
      userId,
      companyId,
      vehicleId,
    });
    return jsonOk(vehicle);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ companyId: string; vehicleId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, vehicleId } = await context.params;
    const body = await request.json();
    const vehicle = await updateVendorVehicle({
      userId,
      companyId,
      vehicleId,
      body,
    });
    return jsonOk(vehicle);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
