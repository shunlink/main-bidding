import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorRequirementDetailView } from "@/components/vendor/vendor-requirement-detail";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";
import { linkPath } from "@/lib/env";

type PageProps = {
  params: Promise<{ requirementId: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorRequirementDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { requirementId } = await params;
  const sp = await searchParams;
  const { companies, companyId } = await resolveCompanyForKind("VENDOR", sp.companyId);

  const backHref = companyId
    ? linkPath(`/vendor/requirements?companyId=${encodeURIComponent(companyId)}`)
    : linkPath("/vendor/requirements");
  const shellPath = `/vendor/requirements/${requirementId}`;

  return (
    <BiddingAppShell
      route="vendor"
      pathname={shellPath}
      title="Auction room"
      description="Review the load, track live bids and place your quote."
      actions={
        <CompanySwitcher
          companies={companies}
          companyId={companyId}
          basePath="/vendor/requirements"
        />
      }
    >
      {companyId ? (
        <VendorRequirementDetailView
          companyId={companyId}
          requirementId={requirementId}
          backHref={backHref}
        />
      ) : null}
    </BiddingAppShell>
  );
}