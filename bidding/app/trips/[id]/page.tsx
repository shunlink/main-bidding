import { VendorTripPage } from "@/components/vendor/vendor-trip-page";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function TripsDetailRoutePage({ params, searchParams }: PageProps) {
  const { id: tripId } = await params;
  return <VendorTripPage tripId={tripId} searchParams={searchParams} />;
}
