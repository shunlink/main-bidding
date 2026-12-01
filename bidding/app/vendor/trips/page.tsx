import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorTmsWorkspace } from "@/components/vendor/vendor-tms-workspace";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorTripsPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "VENDOR",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/trips"
      title="Assigned trips"
      description="Execution status from TMS for loads you won on the board."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/trips" />
      }
    >
      {companyId ? (
        <VendorTmsWorkspace companyId={companyId} view="trips" />
      ) : (
        <p className="text-sm text-muted-foreground">Select a carrier company.</p>
      )}
    </BiddingAppShell>
  );
}
