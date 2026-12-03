import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Client main column: shipper pages own layout via {@link ClientPageShell}.
 * Non-/client routes are unaffected.
 */
export function ClientMainSurface({
  pathname = "",
  children,
  className,
}: {
  pathname?: string;
  children: ReactNode;
  className?: string;
}) {
  if (
    pathname.startsWith("/client") ||
    pathname === "/vendor/dashboard" ||
    pathname === "/vendor/requirements" ||
    pathname === "/vendor/payments" ||
    pathname === "/vendor/trips" ||
    pathname.startsWith("/vendor/trips/") ||
    pathname === "/vendor/fleet" ||
    pathname === "/vendor/bids" ||
    pathname === "/vendor/empty-vehicles/new" ||
    pathname === "/faq" ||
    pathname.startsWith("/vendor/requirements/")
  ) {
    const vendorShell =
      pathname === "/vendor/dashboard" || pathname.startsWith("/vendor/");
    return (
      <div
        className={cn(
          "flex min-h-full w-full flex-1 flex-col",
          vendorShell && "bg-[#F4F7FB]",
          className,
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-full w-full rounded-tl-[28px] bg-[#F4F7FB] px-4 py-5 pb-8 lg:px-8",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </div>
  );
}