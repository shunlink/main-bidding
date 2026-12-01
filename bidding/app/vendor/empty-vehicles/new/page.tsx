import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { EmptyVehicleForm } from "@/components/vendor/empty-vehicle-form";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorEmptyVehiclePage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "VENDOR",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/empty-vehicles/new"
      title="Add empty vehicle"
      description="Post available trucks to the live ShunLink feed so shippers can discover capacity in real time."
      actions={
        <CompanySwitcher
          companies={companies}
          companyId={companyId}
          basePath="/vendor/empty-vehicles/new"
        />
      }
    >
      {companyId ? <EmptyVehicleForm key={companyId} companyId={companyId} /> : null}
    </BiddingAppShell>
  );
}
