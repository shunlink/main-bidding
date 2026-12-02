import { ClientInvoiceDetailPage } from "@/components/client-requirements/client-invoice-detail-page";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientInvoiceDetailRoute({
  params,
  searchParams,
}: PageProps) {
  const { id: invoiceId } = await params;
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname={`/client/invoices/${invoiceId}`}
      title="Invoice"
      description="Tax invoice from operations."
      actions={
        <CompanySwitcher appearance="hero" companies={companies} companyId={companyId} basePath="/client/invoices" />
      }
    >
      {companyId ? (
        <ClientInvoiceDetailPage companyId={companyId} invoiceId={invoiceId} />
      ) : (
        <p className="text-sm text-muted-foreground">Select a client company.</p>
      )}
    </BiddingAppShell>
  );
}
