/**
 * Auth.js session cookies are encrypted with AUTH_SECRET.
 * Middleware and API routes must use the same value (set before `next build`).
 */
export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set to at least 32 characters (see .env.example).",
    );
  }
  const placeholder = "replace-with-at-least-32-characters-secret";
  if (secret === placeholder && process.env.NODE_ENV === "production") {
    throw new Error(
      "Replace the default AUTH_SECRET in .env before running production builds.",
    );
  }
  return secret;
}
