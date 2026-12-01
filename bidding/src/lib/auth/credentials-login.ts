import { verifyPassword } from "@/lib/auth/password";
import {
  provisionLocalUserFromTms,
  verifyTmsCredentials,
} from "@/lib/auth/tms-credentials-provision";
import { prisma } from "@/lib/db";

export type CredentialsLoginUser = {
  id: string;
  email: string;
  name: string | null;
};

export async function authenticateWithCredentials(
  email: string,
  password: string,
): Promise<CredentialsLoginUser | null> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (user?.passwordHash) {
    const valid = await verifyPassword(password, user.passwordHash);
    if (valid) {
      return {
        id: user.id,
        email: user.email,
        name: user.name,
      };
    }
  }

  const tmsPayload = await verifyTmsCredentials(email, password);
  if (!tmsPayload) {
    return null;
  }

  const provisioned = await provisionLocalUserFromTms(tmsPayload);
  return {
    id: provisioned.id,
    email: provisioned.email,
    name: provisioned.name,
  };
}
