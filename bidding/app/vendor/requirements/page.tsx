import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorPortal } from "@/components/vendor/vendor-portal";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string; match?: string }>;
};

export default async function VendorRequirementsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const { companies, companyId } = await resolveCompanyForKind("VENDOR", params.companyId);

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/requirements"
      title="Load board"
      description="Live loads from verified shippers. Pick one, quote your rate, negotiate."
      actions={<CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/requirements" />}
    >
      {companyId ? (
        <VendorPortal
          key={companyId}
          companyId={companyId}
          initialView="requirements"
          initialMatchFleet={params.match === "1"}
        />
      ) : null}
    </BiddingAppShell>
  );
}
