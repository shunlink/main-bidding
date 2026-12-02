import { ClientDashboardHome } from "@/components/client-requirements/client-dashboard-home";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientDashboardPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/dashboard"
      title="Dashboard"
      description="Overview of loads, pickups, and quick links to requirements and carrier pricing."
      actions={
        <CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/dashboard" />
      }
    >
      {companyId ? (
        <ClientDashboardHome companyId={companyId} />
      ) : (
        <p className="text-sm text-muted-foreground">No client company is linked to this account yet.</p>
      )}
    </BiddingAppShell>
  );
}
