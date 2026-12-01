import type { MembershipKind } from "@prisma/client";

import { auth } from "@/lib/auth";
import { getActiveMemberships } from "@/lib/authorization/membership";

/** Picks the requested company if the user belongs to it, else their first company of that kind. */
export async function resolveCompanyForKind(kind: MembershipKind, requestedCompanyId?: string) {
  const session = await auth();
  const memberships = session?.user?.id ? await getActiveMemberships(session.user.id) : [];
  const companies = memberships.filter((membership) => membership.kind === kind);
  const companyId =
    requestedCompanyId && companies.some((row) => row.companyId === requestedCompanyId)
      ? requestedCompanyId
      : companies[0]?.companyId;
  return { companies, companyId };
}
