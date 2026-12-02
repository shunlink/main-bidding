import { ClientProfilePage } from "@/components/client-requirements/client-profile-page";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientProfileRoute({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/profile"
      title="Profile"
      description="Company details and verification status."
      actions={
        <CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/profile" />
      }
    >
      {companyId ? (
        <ClientProfilePage companyId={companyId} />
      ) : (
        <p className="text-sm text-muted-foreground">Select a client company.</p>
      )}
    </BiddingAppShell>
  );
}
