import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  EMAIL_VERIFICATION_BYPASS_COOKIE,
  isEmailVerificationBypassUiEnabled,
} from "@/lib/authorization/email-verification-policy";
import { getBasePath } from "@/lib/env";
import { AppError } from "@/lib/security/errors";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function POST(request: Request) {
  try {
    if (!isEmailVerificationBypassUiEnabled()) {
      throw new AppError("Email verification bypass is disabled.", {
        statusCode: 403,
        code: "BYPASS_DISABLED",
        expose: true,
      });
    }

    const body = (await request.json()) as { skip?: boolean };
    const skip = body.skip === true;
    const cookiePath = getBasePath() || "/";

    const response = jsonOk({ skip });
    if (skip) {
      response.cookies.set(EMAIL_VERIFICATION_BYPASS_COOKIE, "1", {
        path: cookiePath,
        httpOnly: true,
        sameSite: "lax",
        maxAge: COOKIE_MAX_AGE_SECONDS,
      });
    } else {
      response.cookies.set(EMAIL_VERIFICATION_BYPASS_COOKIE, "", {
        path: cookiePath,
        httpOnly: true,
        sameSite: "lax",
        maxAge: 0,
      });
    }

    return response;
  } catch (error) {
    return jsonError(error);
  }
}
