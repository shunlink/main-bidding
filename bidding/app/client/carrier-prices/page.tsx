import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<{ companyId?: string }>;
};

export default async function ClientCarrierPricesRoute({ searchParams }: PageProps) {
  const { companyId } = await searchParams;
  const params = new URLSearchParams({ status: "CURATED" });
  if (companyId) {
    params.set("companyId", companyId);
  }
  redirect(`/client/requirements?${params.toString()}`);
}
