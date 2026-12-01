import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  assertTmsAdminRequest,
  assertTmsAdminRole,
} from "@/lib/tms-admin/auth";
import { listPendingApplications } from "@/lib/tms-admin/onboarding-review";

export async function GET(request: Request) {
  try {
    const actor = assertTmsAdminRequest(request);
    assertTmsAdminRole(actor);
    const applications = await listPendingApplications();
    return jsonOk({
      applications: applications.map((row) => ({
        id: row.id,
        kind: row.kind,
        status: row.status,
        submittedAt: row.submittedAt,
        company: row.company,
      })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
