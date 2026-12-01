import { initiatePasswordReset } from "@/lib/auth/password-reset";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { buildPasswordResetChallengeCookie } from "@/lib/otp/challenge-cookie";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { identifier?: string };
    const result = await initiatePasswordReset(body.identifier ?? "");
    const headers: HeadersInit = {};
    if (result.challengeId) {
      headers["set-cookie"] = buildPasswordResetChallengeCookie(
        result.challengeId,
      ).header;
    }
    return jsonOk({ message: result.message }, { headers });
  } catch (error) {
    return jsonError(error);
  }
}
