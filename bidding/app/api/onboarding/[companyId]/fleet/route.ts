import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { upsertVendorFleet } from "@/lib/onboarding/service";

export async function PUT(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const { companyId } = await context.params;
    const body = (await request.json()) as {
      vehicles?: unknown[];
      drivers?: unknown[];
    };
    await upsertVendorFleet({
      userId,
      companyId,
      vehicles: body.vehicles ?? [],
      drivers: body.drivers ?? [],
    });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
