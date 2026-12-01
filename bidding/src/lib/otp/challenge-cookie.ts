import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "__Host-bidding-pwd-challenge";
const MAX_AGE_SECONDS = 10 * 60;

function signingSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is required for password-reset cookies");
  }
  return secret;
}

function signChallengeId(challengeId: string): string {
  return createHmac("sha256", signingSecret())
    .update(challengeId)
    .digest("base64url");
}

export function buildPasswordResetChallengeCookie(
  challengeId: string,
): { name: string; value: string; header: string } {
  const signature = signChallengeId(challengeId);
  const value = `${challengeId}.${signature}`;
  const secure =
    process.env.NODE_ENV === "production" ? "; Secure" : "";
  const header = `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE_SECONDS}${secure}`;
  return { name: COOKIE_NAME, value, header };
}

export function readPasswordResetChallengeId(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!match) {
    return null;
  }
  const raw = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [challengeId, signature] = raw.split(".");
  if (!challengeId || !signature) {
    return null;
  }
  const expected = signChallengeId(challengeId);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }
  return challengeId;
}

export function clearPasswordResetChallengeCookie(): string {
  const secure =
    process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}
