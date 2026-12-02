import { ClientInvoicesPage } from "@/components/client-requirements/client-invoices-page";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientInvoicesRoute({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/invoices"
      title="Invoices"
      description="Tax invoices and billing documents for your freight."
      actions={
        <CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/invoices" />
      }
    >
      {companyId ? (
        <ClientInvoicesPage companyId={companyId} />
      ) : (
        <p className="text-sm text-muted-foreground">Select a client company.</p>
      )}
    </BiddingAppShell>
  );
}
