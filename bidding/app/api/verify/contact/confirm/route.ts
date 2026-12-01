import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { verifyChallengeOtp } from "@/lib/otp/challenge-service";
import { markContactVerified } from "@/lib/auth/contact-verification";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const body = (await request.json()) as {
      otp?: string;
      purpose?: string;
    };
    if (!body.otp || !body.purpose) {
      throw new Error("Missing fields");
    }
    if (
      body.purpose !== "EMAIL_VERIFY" &&
      body.purpose !== "MOBILE_VERIFY"
    ) {
      throw new Error("Invalid purpose");
    }
    const verified = await verifyChallengeOtp({
      userId,
      purpose: body.purpose,
      otp: body.otp,
    });
    if (verified.purpose !== body.purpose) {
      throw new Error("Invalid purpose");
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
