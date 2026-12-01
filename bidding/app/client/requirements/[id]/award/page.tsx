import Link from "next/link";
import { redirect } from "next/navigation";

import { CuratedAwardWorkspace } from "@/components/client-requirements/curated-award-workspace";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { auth } from "@/lib/auth";
import { getClientCuratedAwardView } from "@/lib/auction/client-service";
import { requireUserId } from "@/lib/authorization/membership";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";
import { prisma } from "@/lib/db";
import { linkPath } from "@/lib/env";
import { AppError } from "@/lib/security/errors";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientCuratedAwardPage({
  params,
  searchParams,
}: PageProps) {
  const { id: requirementId } = await params;
  const { companyId: requestedCompanyId } = await searchParams;

  const session = await auth();
  const userId = await requireUserId(session?.user?.id);

  const requirement = await prisma.loadRequirement.findUnique({
    where: { id: requirementId },
    select: { clientCompanyId: true, status: true, title: true },
  });

  if (!requirement) {
    // next/navigation redirect() already applies basePath — do not wrap with withBasePath.
    redirect("/client/requirements");
  }

  if (requirement.status === "AWARDED" || requirement.status === "INDENT_CREATED") {
    redirect(`/client/requirements?companyId=${requirement.clientCompanyId}`);
  }

  const { companies, companyId: resolvedCompanyId } =
    await resolveCompanyForKind("CLIENT", requestedCompanyId);

  const companyId =
    resolvedCompanyId === requirement.clientCompanyId
      ? resolvedCompanyId
      : requirement.clientCompanyId;

  const hasAccess = companies.some((row) => row.companyId === companyId);
  if (!hasAccess) {
    redirect("/client/requirements");
  }

  let view;
  try {
    view = await getClientCuratedAwardView({
      userId,
      requirementId,
      clientCompanyId: companyId,
    });
  } catch (error) {
    const message =
      error instanceof AppError && error.expose
        ? error.message
        : "This requirement is not available for award.";

    return (
      <BiddingAppShell
        route="client"
        pathname="/client/requirements"
        title="Award load"
        description="Select a curated carrier rate."
        actions={
          <CompanySwitcher
            companies={companies}
            companyId={companyId}
            basePath="/client/requirements"
          />
        }
        layout="workspace"
      >
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">{message}</p>
          <Link
            href={linkPath(`/client/requirements?companyId=${companyId}`)}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to requirements
          </Link>
        </div>
      </BiddingAppShell>
    );
  }

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/requirements"
      title="Award load"
      description={requirement.title}
      actions={
        <CompanySwitcher
          companies={companies}
          companyId={companyId}
          basePath="/client/requirements"
        />
      }
      layout="workspace"
    >
      <CuratedAwardWorkspace companyId={companyId} view={view} />
    </BiddingAppShell>
  );
}
