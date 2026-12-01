import { VendorTripPage } from "@/components/vendor/vendor-trip-page";

type PageProps = {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

export default async function VendorTripDetailRoutePage({
  params,
  searchParams,
}: PageProps) {
  const { tripId } = await params;
  return <VendorTripPage tripId={tripId} searchParams={searchParams} />;
}
