import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import { vendorTmsUploadPod } from "@/lib/vendor/tms-bff";
import { AppError } from "@/lib/security/errors";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { id: tripId } = await context.params;
    const companyId = new URL(request.url).searchParams.get("companyId")?.trim();
    if (!companyId) {
      throw new AppError("companyId query parameter is required.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        expose: true,
      });
    }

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
