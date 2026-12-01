import { auth } from "@/lib/auth";
import { requireUserId } from "@/lib/authorization/membership";
import { AppError } from "@/lib/security/errors";

export async function requireRouteSession() {
  const session = await auth();
  const userId = await requireUserId(session?.user?.id);
  return { session, userId };
}

export function zodToAppError(error: unknown): AppError {
  if (error && typeof error === "object" && "issues" in error) {
    const issues = (error as { issues: { message: string }[] }).issues;
    return new AppError(issues[0]?.message ?? "Invalid request.", {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      expose: true,
    });
  }
  if (error instanceof AppError) {
    return error;
  }
  return new AppError("Invalid request.", {
    statusCode: 400,
    code: "VALIDATION_ERROR",
    expose: true,
  });
}
