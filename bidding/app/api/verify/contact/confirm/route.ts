import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { verifyChallengeOtp } from "@/lib/otp/challenge-service";
import { markContactVerified } from "@/lib/auth/contact-verification";
import { AppError } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const body = (await request.json()) as {
      otp?: string;
      purpose?: string;
    };
    if (!body.otp?.trim() || !body.purpose?.trim()) {
      throw new AppError("OTP and purpose are required.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        expose: true,
      });
    }
    if (
      body.purpose !== "EMAIL_VERIFY" &&
      body.purpose !== "MOBILE_VERIFY"
    ) {
      throw new AppError("Invalid verification purpose.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        expose: true,
      });
    }
    const verified = await verifyChallengeOtp({
      userId,
      purpose: body.purpose,
      otp: body.otp,
    });
    if (verified.purpose !== body.purpose) {
      throw new AppError("OTP does not match this verification purpose.", {
        statusCode: 400,
        code: "VALIDATION_ERROR",
        expose: true,
      });
    }
    await markContactVerified({
      userId,
      purpose: body.purpose,
    });
    return jsonOk({ verified: true });
  } catch (error) {
    return jsonError(error);
  }
}
