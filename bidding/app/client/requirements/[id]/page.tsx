import { ClientRequirementsPortal } from "@/components/client-requirements/client-requirements-portal";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientRequirementDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname={`/client/requirements/${id}`}
      title="Requirement"
      description="Lane, cargo, auction status, and carrier award."
      actions={
        <CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/requirements" />
      }
    >
      {companyId ? (
        <ClientRequirementsPortal
          key={`${companyId}-${id}`}
          companyId={companyId}
          viewMode="detail"
          requirementId={id}
        />
      ) : (
        <p className="text-sm text-muted-foreground">No client company is linked to this account yet.</p>
      )}
    </BiddingAppShell>
  );
}
