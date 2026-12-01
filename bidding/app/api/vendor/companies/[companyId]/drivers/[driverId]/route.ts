import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import {
  getVendorDriver,
  updateVendorDriver,
} from "@/lib/vendor/fleet-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string; driverId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, driverId } = await context.params;
    const driver = await getVendorDriver({
      userId,
      companyId,
      driverId,
    });
    return jsonOk(driver);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ companyId: string; driverId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, driverId } = await context.params;
    const body = await request.json();
    const driver = await updateVendorDriver({
      userId,
      companyId,
      driverId,
      body,
    });
    return jsonOk(driver);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
