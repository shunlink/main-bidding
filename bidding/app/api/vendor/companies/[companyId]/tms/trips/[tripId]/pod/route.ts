import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { vendorTmsUploadPod } from "@/lib/vendor/tms-bff";

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string; tripId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId, tripId } = await context.params;
    const formData = await request.formData();
    const data = await vendorTmsUploadPod({
      userId,
      companyId,
      tripId,
      formData,
    });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
