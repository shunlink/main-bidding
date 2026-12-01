import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorTripDetailClient } from "@/components/vendor/vendor-trip-detail-client";
import { resolveCompanyForKind } from "@/lib/authorization/resolve-company";
import { loadVendorTripDetailForPage } from "@/lib/vendor/load-vendor-trip-page";

type VendorTripPageProps = {
  tripId: string;
  searchParams: Promise<{ companyId?: string }>;
};

export async function VendorTripPage({ tripId, searchParams }: VendorTripPageProps) {
  const { companies, companyId } = await resolveCompanyForKind(
    "VENDOR",
    (await searchParams).companyId,
  );

  const loaded = await loadVendorTripDetailForPage({ tripId, companyId });

  return (
    <BiddingAppShell
      route="vendor"
      pathname="/vendor/trips"
      title="Trip detail"
      description="Lane, status, advance requests, and proof of delivery."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/trips" />
      }
    >
      {!companyId ? (
        <p className="text-sm text-muted-foreground">Select a carrier company.</p>
      ) : loaded.ok ? (
        <VendorTripDetailClient
          companyId={loaded.companyId}
          tripId={loaded.tripId}
          initialDetail={loaded.detail}
        />
      ) : (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loaded.reason === "error"
            ? loaded.message
            : "Could not load this trip. It may still be syncing from operations — try again in a moment."}
        </p>
      )}
    </BiddingAppShell>
  );
}
