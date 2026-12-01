import { jsonError, jsonOk } from "@/lib/api/json-route";
import { closeDueAuctions } from "@/lib/auction/close-due-auctions";
import { AppError } from "@/lib/security/errors";

/**
 * Closes live auctions whose scheduledCloseAt has passed.
 * Call from an external scheduler with `Authorization: Bearer $CRON_SECRET`.
 */
export async function POST(request: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = request.headers.get("authorization");
    const bearerOk = cronSecret && authHeader === `Bearer ${cronSecret}`;
    if (!bearerOk) {
      throw new AppError("Unauthorized.", {
        statusCode: 401,
        code: "UNAUTHORIZED",
        expose: true,
      });
    }

    const result = await closeDueAuctions({ limit: 100 });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}