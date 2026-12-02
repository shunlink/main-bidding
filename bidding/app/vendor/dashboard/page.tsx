import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorPortal } from "@/components/vendor/vendor-portal";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorDashboardPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind("VENDOR", (await searchParams).companyId);

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/dashboard"
      title="Home"
      description="Loads, trips, earnings, and verification at a glance."
      actions={<CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/dashboard" />}
    >
      {companyId ? (
        <VendorPortal key={companyId} companyId={companyId} initialView="dashboard" />
      ) : (
        <p className="text-sm text-muted-foreground">No carrier company is linked to this account yet.</p>
      )}
    </BiddingAppShell>
  );
}