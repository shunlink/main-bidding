import { jsonError, jsonOk } from "@/lib/api/json-route";
import { awardCuratedQuote } from "@/lib/auction/client-service";
import { awardCuratedQuoteBodySchema } from "@/lib/auction/validation";
import { prisma } from "@/lib/db";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { AppError } from "@/lib/security/errors";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { id: requirementId } = await context.params;
    const body = awardCuratedQuoteBodySchema.parse(await request.json());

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
      minRole: "COMPANY_ADMIN",
    });

    const result = await awardCuratedQuote({
      userId,
      requirementId,
      clientCompanyId: requirement.clientCompanyId,
      quoteId: body.quoteId,
      penaltyAccepted: body.penaltyAccepted,
    });
    return jsonOk(result);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
