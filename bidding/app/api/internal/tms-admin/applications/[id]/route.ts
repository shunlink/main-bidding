import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  assertTmsAdminRequest,
  assertTmsAdminRole,
} from "@/lib/tms-admin/auth";
import {
  getApplicationDetail,
  markUnderReview,
} from "@/lib/tms-admin/onboarding-review";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = assertTmsAdminRequest(request);
    assertTmsAdminRole(actor);
    const { id } = await context.params;
    await markUnderReview(id, actor);
    const application = await getApplicationDetail(id);
    return jsonOk({ application });
  } catch (error) {
    return jsonError(error);
  }
}
