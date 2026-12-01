import { jsonError, jsonOk } from "@/lib/api/json-route";
import { getClientCuratedAwardView } from "@/lib/auction/client-service";
import { prisma } from "@/lib/db";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { AppError } from "@/lib/security/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { id: requirementId } = await context.params;

    const requirement = await prisma.loadRequirement.findUnique({
      where: { id: requirementId },
      select: { clientCompanyId: true },
    });

    if (!requirement) {
      throw new AppError("Requirement not found.", {
        statusCode: 404,
        code: "NOT_FOUND",
        expose: true,
      });
    }

    await requireCompanyAccess({
      userId,
      companyId: requirement.clientCompanyId,
      kind: "CLIENT",
    });

    const view = await getClientCuratedAwardView({
      userId,
      requirementId,
      clientCompanyId: requirement.clientCompanyId,
    });

    return jsonOk(view);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
