import { registerPlatformUser } from "@/lib/auth/register-user";
import { jsonError, jsonOk } from "@/lib/api/json-route";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await registerPlatformUser(body);
    return jsonOk({
      message:
        "Registration received. Sign in and complete contact verification.",
      ...(result.alreadyRegistered ? {} : { userId: result.userId }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
