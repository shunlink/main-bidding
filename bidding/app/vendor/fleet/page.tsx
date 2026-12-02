import { Truck } from "lucide-react";

import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VendorEmptyCompanyPrompt } from "@/components/vendor/vendor-empty-company-prompt";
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
      description="Manage your trucks and drivers for load allocation."
      actions={<CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/fleet" />}
    >
      {companyId ? (
        <VendorPortal key={companyId} companyId={companyId} initialView="fleet" />
      ) : (
        <VendorPageShell
          eyebrow="Fleet"
          title="Manage your trucks and drivers for load allocation."
          titleIcon={<ShellTitleIcon icon={Truck} />}
        >
          <VendorEmptyCompanyPrompt context="manage fleet" />
        </VendorPageShell>
      )}
    </BiddingAppShell>
  );
}
