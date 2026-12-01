import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import {
  createVendorDriver,
  listVendorDrivers,
} from "@/lib/vendor/fleet-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const items = await listVendorDrivers({ userId, companyId });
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
    const driver = await createVendorDriver({
      userId,
      companyId,
      body,
    });
    return jsonOk(driver, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
