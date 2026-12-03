import type { BiddingAccess } from "@/lib/authorization/bidding-access";

export type NavIconKey =
  | "desk"
  | "overview"
  | "dashboard"
  | "carrier"
  | "invoices"
  | "profile"
  | "board"
  | "fleet"
  | "emptyVehicle"
  | "vendorHome"
  | "trips"
  | "payments"
  | "verify"
  | "onboarding"
  | "faq";

export type BiddingNavItem = {
  href: string;
  label: string;
  icon?: NavIconKey;
  /** Only highlight on an exact path match (for parent routes like `/vendor`). */
  exact?: boolean;
  active?: boolean;
};

export type Persona = "client" | "vendor" | "neutral";

export function buildWorkspaceNav(
  access: BiddingAccess,
  pathname: string,
): BiddingNavItem[] {
  const items: BiddingNavItem[] = [];

  if (access.portal === "both") {
    items.push({ href: "/dashboard", label: "Overview", icon: "overview", exact: true });
  }

  if (access.hasClient && access.portal !== "vendor") {
    items.push(
      { href: "/client/dashboard", label: "Dashboard", icon: "dashboard", exact: true },
      { href: "/client/requirements", label: "Requirements", icon: "desk" },
      { href: "/client/invoices", label: "Invoices", icon: "invoices" },
      { href: "/client/payments", label: "Payments", icon: "payments" },
      { href: "/client/profile", label: "Profile", icon: "profile" },
      { href: "/faq", label: "How it works & FAQ", icon: "faq" },
    );
  }

  if (access.hasVendor && access.portal !== "client") {
    items.push(
      { href: "/vendor/dashboard", label: "Home", icon: "vendorHome", exact: true },
      { href: "/vendor/requirements", label: "Load board", icon: "board" },
      { href: "/vendor/trips", label: "Assigned trips", icon: "trips" },
      { href: "/vendor/payments", label: "Payments", icon: "payments" },
      { href: "/vendor/fleet", label: "Fleet", icon: "fleet" },
      { href: "/faq", label: "How it works & FAQ", icon: "faq" },
    );
  }

  if (access.needsVerify) {
    items.push({ href: "/verify", label: "Verification", icon: "verify" });
  }

  if (access.needsOnboarding) {
    items.push({ href: "/onboarding", label: "Onboarding", icon: "onboarding" });
  }

  return withActiveNav(items, pathname);
}

export function withActiveNav(
  items: BiddingNavItem[],
  pathname: string,
): BiddingNavItem[] {
  return items.map((item) => ({
    ...item,
    active:
      pathname === item.href ||
      (!item.exact && pathname.startsWith(`${item.href}/`)),
  }));
}

export function personaClassName(persona: Persona): string {
  if (persona === "client") return "persona-client";
  if (persona === "vendor") return "persona-vendor";
  return "";
}
