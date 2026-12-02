import { redirect } from "next/navigation";

import { linkPath } from "@/lib/env";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ companyId?: string }>;
};

/** Legacy URL → canonical vendor trip detail. */
export default async function TripsDetailRoutePage({ params, searchParams }: PageProps) {
  const { id: tripId } = await params;
  const { companyId } = await searchParams;
  const suffix = companyId ? `?companyId=${encodeURIComponent(companyId)}` : "";
  redirect(linkPath(`/vendor/trips/${encodeURIComponent(tripId)}${suffix}`));
}