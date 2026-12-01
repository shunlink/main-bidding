/**
 * Resolves the authenticated SHUN LINK employee from the webmail session cookie.
 * TMS Admin bidding approval uses the same employee register as webmail (email match).
 */

import { webmailUserFromToken } from "./webmail";

const cookieName = "__Host-shunlink_mail_session";

export type TmsEmployeeSession = {
  id: string;
  name: string;
  email: string;
};

function sessionTokenFromRequest(request: Request): string {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));
  return match ? decodeURIComponent(match.slice(cookieName.length + 1)) : "";
}

export async function getTmsEmployeeSession(
  request: Request,
): Promise<TmsEmployeeSession | null> {
  const token = sessionTokenFromRequest(request);
  if (!token) {
    return null;
  }
  const user = await webmailUserFromToken(token);
  if (!user) {
    return null;
  }
  return { id: user.id, name: user.name, email: user.email };
}

export async function requireTmsEmployeeSession(
  request: Request,
): Promise<TmsEmployeeSession> {
  const session = await getTmsEmployeeSession(request);
  if (!session) {
    throw new Error("Employee sign-in required. Use Webmail to authenticate.");
  }
  return session;
}
