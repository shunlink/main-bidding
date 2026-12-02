"use client";

import { VendorDashboardHome } from "@/components/vendor/vendor-dashboard-home";
import { VendorFleetPage } from "@/components/vendor/vendor-fleet-page";
import { VendorLoadBoard } from "@/components/vendor/vendor-load-board";

type VendorPortalProps = {
  companyId: string;
  initialView: "dashboard" | "fleet" | "requirements";
};

export function VendorPortal({ companyId, initialView }: VendorPortalProps) {
  if (initialView === "fleet") return <VendorFleetPage companyId={companyId} />;
  if (initialView === "requirements") {
    return <VendorLoadBoard companyId={companyId} />;
  }
  return <VendorDashboardHome companyId={companyId} />;
}


