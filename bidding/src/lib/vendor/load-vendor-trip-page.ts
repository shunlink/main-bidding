import { auth } from "@/lib/auth";
import { requireUserId } from "@/lib/authorization/membership";
import { vendorTmsTripDetail } from "@/lib/vendor/tms-bff";

export async function loadVendorTripDetailForPage(input: {
  tripId: string;
  companyId: string | null;
}) {
  if (!input.companyId) {
    return { ok: false as const, reason: "no_company" as const };
  }

  const session = await auth();
  const userId = await requireUserId(session?.user?.id);

  try {
    const detail = await vendorTmsTripDetail({
      userId,
      companyId: input.companyId,
      tripId: input.tripId,
    });
    const record = detail as Record<string, unknown>;
    const resolvedTripId =
      typeof record.tripId === "string" && record.tripId.length > 0
        ? record.tripId
        : typeof record.id === "string" && record.id.length > 0
          ? record.id
          : input.tripId;

    return {
      ok: true as const,
      companyId: input.companyId,
      tripId: resolvedTripId,
      detail: record,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load trip details";
    return { ok: false as const, reason: "error" as const, message };
  }
}
