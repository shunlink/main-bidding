import { ClientPaymentsPage } from "@/components/client-requirements/client-payments-page";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientPaymentsRoute({ searchParams }: PageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "CLIENT",
    (await searchParams).companyId,
  );

  return (
    <BiddingAppShell
      route="client"
      pathname="/client/payments"
      title="Payments"
      description="Outstanding and settled payments against your invoices."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/client/payments" />
      }
    >
      {companyId ? (
        <ClientPaymentsPage companyId={companyId} />
      ) : (
        <p className="text-sm text-muted-foreground">Select a client company.</p>
      )}
    </BiddingAppShell>
  );
}
