import { BiddingFaqPublicView, BiddingFaqShellView } from "@/components/faq/bidding-faq-view";
import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { auth } from "@/lib/auth";
import { getBiddingAccess } from "@/lib/authorization/bidding-access";

type FaqPageProps = {
  searchParams: Promise<{ role?: string }>;
};

export default async function FaqPage({ searchParams }: FaqPageProps) {
  const [{ role }, session] = await Promise.all([searchParams, auth()]);
  const requestedRole =
    role?.toLowerCase() === "client"
      ? "CLIENT"
      : role?.toLowerCase() === "vendor"
        ? "VENDOR"
        : null;

  const userId = session?.user?.id;
  const access = userId ? await getBiddingAccess(userId) : null;

  if (!access) {
    return <BiddingFaqPublicView initialRole={requestedRole ?? "CLIENT"} />;
  }

  const portalMode = access.portal === "vendor" ? "vendor" : "client";
  const initialRole = requestedRole ?? (portalMode === "vendor" ? "VENDOR" : "CLIENT");

  return (
    <BiddingAppShell
      route="authenticated"
      pathname="/faq"
      title="How It Works & FAQ"
      description="Platform guide for clients (shippers) and vendors (carriers)."
    >
      <BiddingFaqShellView initialRole={initialRole} portalMode={portalMode} />
    </BiddingAppShell>
  );
}
