import { jsonError, jsonOk } from "@/lib/api/json-route";
import { assertVendorCanParticipateOnLoads } from "@/lib/authorization/onboarding";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { emptyVehicleBodySchema } from "@/lib/empty-vehicles/validation";
import { submitEmptyVehiclePosting } from "@/lib/empty-vehicles/service";

export async function POST(request: Request) {
  try {
    const { userId } = await requireRouteSession();
    const body = await request.json();
    const parsed = emptyVehicleBodySchema.parse(body);
    await assertVendorCanParticipateOnLoads({
      userId,
      companyId: parsed.vendorCompanyId,
    });
    const vehicle = await submitEmptyVehiclePosting({ userId, body });
    return jsonOk(vehicle, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
