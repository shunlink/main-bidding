export const runtime = "nodejs";

import { ensureBindings } from "../../../db/ensure-bindings";
import { authenticateWebmail, composeWebmail, getWebmailState, replyWebmail, signOutWebmail, updateWebmailThread, WebmailError, webmailUserFromToken } from "../../../db/webmail";

const cookieName = "__Host-shunlink_mail_session";
const sessionCookie = "Path=/; HttpOnly; Secure; SameSite=Strict; Priority=High";

function tokenFromRequest(request: Request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`));
  return match ? decodeURIComponent(match.slice(cookieName.length + 1)) : "";
}

function response(data: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
}

function errorResponse(error: unknown) {
  if (error instanceof WebmailError) return response({ error: error.message }, error.status);
  return response({ error: error instanceof Error ? error.message : "Unexpected webmail error" }, 500);
}

function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) throw new WebmailError("Cross-origin request rejected", 403);
}

export async function GET(request: Request) {
  await ensureBindings();
  try {
    const user = await webmailUserFromToken(tokenFromRequest(request));
    if (!user) return response({ error: "Sign in required" }, 401);
    return response({ user: { id: user.id, name: user.name, email: user.email }, ...(await getWebmailState(user.id)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  await ensureBindings();
  try {
    checkOrigin(request);
    if (!(request.headers.get("content-type") || "").includes("application/json")) throw new WebmailError("JSON request required", 415);
    const payload = await request.json() as Record<string, unknown>;
    const action = String(payload.action || "");
    const token = tokenFromRequest(request);

    if (action === "login") {
      const clientKey = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
      const result = await authenticateWebmail(payload.loginId, payload.password, clientKey);
      return response({ ok: true, user: result.user }, 200, { "set-cookie": `${cookieName}=${encodeURIComponent(result.token)}; ${sessionCookie}; Max-Age=43200` });
    }
    if (action === "logout") {
      await signOutWebmail(token);
      return response({ ok: true }, 200, { "set-cookie": `${cookieName}=; ${sessionCookie}; Max-Age=0`, "clear-site-data": '"cache", "cookies", "storage"' });
    }

    const user = await webmailUserFromToken(token);
    if (!user) throw new WebmailError("Your session has expired. Please sign in again.", 401);
    let result: unknown;
    if (action === "compose") result = await composeWebmail(user.id, payload);
    else if (action === "reply") result = await replyWebmail(user.id, payload);
    else if (action === "updateThread") result = await updateWebmailThread(user.id, payload);
    else throw new WebmailError("Unknown webmail action");
    return response({ ok: true, result });
  } catch (error) {
    return errorResponse(error);
  }
}
