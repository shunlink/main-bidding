import { z } from "zod";

import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession, zodToAppError } from "@/lib/client-requirements/route-context";
import { vendorTmsRequestAdvance } from "@/lib/vendor/tms-bff";
import { AppError } from "@/lib/security/errors";

const advanceBodySchema = z.object({
  amount: z.number().positive("amount must be positive"),
  remarks: z.string().trim().optional(),
});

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

    const body = advanceBodySchema.parse(await request.json());
    const data = await vendorTmsRequestAdvance({
      userId,
      companyId,
      tripId,
      amount: body.amount,
      remarks: body.remarks,
    });
    return jsonOk(data);
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) {
      return jsonError(zodToAppError(error));
    }
    return jsonError(error);
  }
}
