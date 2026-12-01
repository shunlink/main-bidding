import Link from "next/link";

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

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/requirements"
      title="Auction room"
      description="Review the lane and place your reverse-auction bid."
      actions={
        <CompanySwitcher
          companies={companies}
          companyId={companyId}
          basePath="/vendor/requirements"
        />
      }
    >
      {companyId ? (
        <div className="pb-8">
          <div className="border-b border-border px-5 py-3">
            <Link
              href={backHref}
              className="text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              ← Back to load board
            </Link>
          </div>
          <VendorRequirementDetailView
            companyId={companyId}
            requirementId={requirementId}
          />
        </div>
      ) : null}
    </BiddingAppShell>
  );
}
