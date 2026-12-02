import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorMyBidsPage } from "@/components/vendor/vendor-my-bids-page";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorBidsPage({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "VENDOR",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/bids"
      title="My bids"
      description="Quotes you have submitted on the load board."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/bids" />
      }
    >
      {companyId ? (
        <VendorMyBidsPage companyId={companyId} />
      ) : (
        <p className="text-sm text-muted-foreground">Select a carrier company.</p>
      )}
    </BiddingAppShell>
  );
}