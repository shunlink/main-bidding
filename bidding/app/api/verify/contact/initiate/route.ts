import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import {
  initiateEmailVerification,
  initiateMobileVerification,
} from "@/lib/auth/contact-verification";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const body = (await request.json()) as { channel?: string };
    const channel = body.channel === "MOBILE" ? "MOBILE" : "EMAIL";
    const result =
      channel === "MOBILE"
        ? await initiateMobileVerification(userId)
        : await initiateEmailVerification(userId);
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
