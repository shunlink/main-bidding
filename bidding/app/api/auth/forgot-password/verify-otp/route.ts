import { verifyPasswordResetOtp } from "@/lib/auth/password-reset";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import {
  clearPasswordResetChallengeCookie,
  readPasswordResetChallengeId,
} from "@/lib/otp/challenge-cookie";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      otp?: string;
    };
    const challengeId = readPasswordResetChallengeId(request);
    if (!challengeId) {
      throw new Error("Verification session expired. Request a new code.");
    }
    const result = await verifyPasswordResetOtp({
      identifier: body.identifier ?? "",
      challengeId,
      otp: body.otp ?? "",
    });
    return jsonOk(result, {
      headers: { "set-cookie": clearPasswordResetChallengeCookie() },
    });
  } catch (error) {
    return jsonError(error);
  }
}
