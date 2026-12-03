import { ClipboardList } from "lucide-react";

import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { CompanySwitcher } from "@/components/layout/company-switcher";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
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
  const detailPath = `/vendor/trips/${encodeURIComponent(tripId)}`;

  return (
    <BiddingAppShell
      route="vendor"
      pathname={detailPath}
      title="Trip Detail"
      description="Lane, status, advance requests, and proof of delivery."
      actions={
        <CompanySwitcher companies={companies} companyId={companyId} basePath="/vendor/trips" />
      }
    >
      <VendorPageShell
        showHero={false}
        eyebrow="Assigned trips"
        title="Trip Detail"
        contentClassName="space-y-5"
        heroChildren={
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FEF9C3]/75 text-[#CA8A04] shadow-2xs">
              <ClipboardList className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
                Trip Detail
              </h1>
              <p className="truncate text-xs text-slate-500">
                Lane, status, advance requests, and proof of delivery.
              </p>
            </div>
          </div>
        }
      >
        {!companyId ? (
          <p className="text-sm text-slate-600">Select a carrier company.</p>
        ) : loaded.ok ? (
          <VendorTripDetailClient
            companyId={loaded.companyId}
            tripId={loaded.tripId}
            initialDetail={loaded.detail}
          />
        ) : (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {loaded.reason === "error"
              ? loaded.message
              : "Could not load this trip. It may still be syncing from operations — try again in a moment."}
          </p>
        )}
      </VendorPageShell>
    </BiddingAppShell>
  );
}
