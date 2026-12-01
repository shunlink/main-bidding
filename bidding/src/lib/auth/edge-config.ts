import type { NextAuthConfig } from "next-auth";

import { getAuthSecret } from "@/lib/auth/secret";

/** Edge-safe auth config for middleware (no Prisma/bcrypt imports). */
export const edgeAuthConfig = {
  providers: [],
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized: async ({ auth, request }) => {
      const pathname = request.nextUrl.pathname;
      const publicPaths = [
        "/",
        "/login",
        "/register",
        "/forgot-password",
        "/verify",
      ];
      if (
        publicPaths.some(
          (segment) =>
            pathname === segment || pathname.endsWith(segment),
        ) ||
        pathname.includes("/api/health") ||
        pathname.includes("/api/register") ||
        pathname.includes("/api/auth/forgot-password") ||
        pathname.includes("/api/auth/") ||
        pathname.includes("/api/internal/tms-admin")
      ) {
        return true;
      }
      return Boolean(auth);
    },
  },
  trustHost: true,
  secret: getAuthSecret(),
} satisfies NextAuthConfig;
