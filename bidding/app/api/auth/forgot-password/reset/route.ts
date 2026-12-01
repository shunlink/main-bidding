import { completePasswordReset } from "@/lib/auth/password-reset";
import { jsonError, jsonOk } from "@/lib/api/json-route";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      resetToken?: string;
      password?: string;
      passwordConfirm?: string;
    };
    await completePasswordReset({
      resetToken: body.resetToken ?? "",
      password: body.password ?? "",
      passwordConfirm: body.passwordConfirm ?? "",
    });
    return jsonOk({ message: "Password updated. You can sign in now." });
  } catch (error) {
    return jsonError(error);
  }
}
