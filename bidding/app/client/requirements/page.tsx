import { ClientRequirementsPortal } from "@/components/client-requirements/client-requirements-portal";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientRequirementsPage({
  searchParams,
}: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind("CLIENT", (await searchParams).companyId);

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/requirements"
      title="Requirements"
      description="Create loads, publish to the board, and open any requirement for auction and award."
      actions={<CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/requirements" />}
    >
      {companyId ? (
        <ClientRequirementsPortal key={companyId} companyId={companyId} viewMode="list" />
      ) : (
        <p className="p-8 text-sm text-muted-foreground">No client company is linked to this account yet.</p>
      )}
    </BiddingAppShell>
  );
}
