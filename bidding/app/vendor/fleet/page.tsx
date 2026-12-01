import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorPortal } from "@/components/vendor/vendor-portal";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorFleetPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind("VENDOR", (await searchParams).companyId);

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/fleet"
      title="Fleet"
      description="Keep trucks and drivers ready so you can accept awarded loads instantly."
      actions={<CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/fleet" />}
    >
      {companyId ? <VendorPortal key={companyId} companyId={companyId} initialView="fleet" /> : null}
    </BiddingAppShell>
  );
}
