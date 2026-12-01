import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorTmsWorkspace } from "@/components/vendor/vendor-tms-workspace";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorPaymentsPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "VENDOR",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/payments"
      title="Payments"
      description="Outstanding and settled amounts from TMS."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/payments" />
      }
    >
      {companyId ? (
        <VendorTmsWorkspace companyId={companyId} view="payments" />
      ) : (
        <p className="text-sm text-muted-foreground">Select a carrier company.</p>
      )}
    </BiddingAppShell>
  );
}
