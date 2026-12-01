import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { authenticateWithCredentials } from "@/lib/auth/credentials-login";
import { prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { AppError } from "@/lib/security/errors";
import { edgeAuthConfig } from "@/lib/auth/edge-config";

const credentialsSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(8).max(128),
});

export const authConfig: NextAuthConfig = {
  ...edgeAuthConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        const limit = checkRateLimit(`auth:login:${email}`, 10, 15 * 60 * 1000);
        if (!limit.allowed) {
          throw new AppError("Too many login attempts. Try again later.", {
            statusCode: 429,
            code: "RATE_LIMITED",
            expose: true,
          });
        }

        const user = await authenticateWithCredentials(email, password);
        if (!user) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  callbacks: {
    ...edgeAuthConfig.callbacks,
    jwt: async ({ token, user }) => {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};
