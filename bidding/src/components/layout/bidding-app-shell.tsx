import type { ReactNode } from "react";

import { AppSidebar, MobileNav } from "@/components/layout/app-sidebar";
import { ClientMainSurface } from "@/components/layout/client-main-surface";
import { ShipperChromeProvider } from "@/components/layout/shipper-chrome";
import { ShipperTopBar } from "@/components/layout/shipper-top-bar";
import {
  buildWorkspaceNav,
  personaClassName,
  type Persona,
} from "@/components/layout/workspace-nav";
import { auth, signOut } from "@/lib/auth";
import type { BiddingAccess } from "@/lib/authorization/bidding-access";
import {
  type BiddingRouteKind,
  enforceRouteAccess,
} from "@/lib/authorization/enforce-route-access";
import { withBasePath } from "@/lib/env";
import { cn } from "@/lib/utils";

type BiddingAppShellProps = {
  pathname: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  route: BiddingRouteKind;
  /** `workspace` gives children the full remaining viewport with no page scroll. */
  layout?: "page" | "workspace";
  /** Override the theme derived from the route (e.g. onboarding a vendor company). */
  persona?: Persona;
  children: ReactNode;
};

const CLIENT_SHELL_PATHS = new Set([
  "/client/dashboard",
  "/client/requirements",
  "/client/invoices",
  "/client/payments",
  "/client/profile",
  "/faq",
]);

function clientUsesShellHero(pathname: string) {
  if (CLIENT_SHELL_PATHS.has(pathname)) return true;
  return (
    pathname.startsWith("/client/requirements/") ||
    pathname.startsWith("/client/invoices/")
  );
}

function vendorUsesShellHero(pathname: string) {
  if (
    pathname === "/vendor/dashboard" ||
    pathname === "/vendor/requirements" ||
    pathname === "/vendor/payments" ||
    pathname === "/vendor/trips" ||
    pathname === "/vendor/fleet" ||
    pathname === "/vendor/bids" ||
    pathname === "/vendor/empty-vehicles/new" ||
    pathname === "/faq"
  ) {
    return true;
  }
  return (
    pathname.startsWith("/vendor/requirements/") || pathname.startsWith("/vendor/trips/")
  );
}

function usesShellHero(pathname: string, persona: Persona) {
  if (persona === "client") return clientUsesShellHero(pathname);
  if (persona === "vendor") return vendorUsesShellHero(pathname);
  return false;
}

function personaFor(route: BiddingRouteKind, access: BiddingAccess | null): Persona {
  if (route === "client") return "client";
  if (route === "vendor") return "vendor";
  if (access?.portal === "client") return "client";
  if (access?.portal === "vendor") return "vendor";
  return "neutral";
}

export async function BiddingAppShell({
  pathname,
  title,
  description,
  actions,
  route,
  layout = "page",
  persona: personaOverride,
  children,
}: BiddingAppShellProps) {
  const { access } = await enforceRouteAccess(route);
  const session = await auth();
  const nav = access ? buildWorkspaceNav(access, pathname) : [];
  const persona = personaOverride ?? personaFor(route, access);
  const brandHref = access?.homePath ?? "/";
  const shellHero = usesShellHero(pathname, persona);
  const showClientLightHeader = persona === "client" && !shellHero;
  const hideClassicHeader = shellHero;
  const user = { name: session?.user?.name, email: session?.user?.email };

  async function signOutAction() {
    "use server";
    // Auth.js redirectTo is origin-absolute; include basePath explicitly.
    await signOut({ redirectTo: withBasePath(route === "vendor" ? "/vendor" : "/client") });
  }

  return (
    <div
      className={cn(
        personaClassName(persona),
        "flex h-dvh flex-col overflow-x-hidden text-foreground lg:flex-row",
        persona === "client" || persona === "vendor" ? "bg-[#0B132B]" : "bg-background",
      )}
    >
      <AppSidebar
        nav={nav}
        persona={persona}
        brandHref={brandHref}
        user={{ name: session?.user?.name, email: session?.user?.email }}
        signOutAction={signOutAction}
      />
      <MobileNav nav={nav} persona={persona} brandHref={brandHref} signOutAction={signOutAction} />
      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col",
          persona === "client" && shellHero && "bg-[#0B132B]",
          persona === "vendor" && shellHero && "bg-[#0B132B]",
        )}
      >
        {hideClassicHeader ? null : (
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/80 px-5 py-3.5 backdrop-blur lg:px-7">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold tracking-tight lg:text-xl">{title}</h1>
              {description ? (
                <p className="truncate text-xs text-muted-foreground lg:text-[13px]">{description}</p>
              ) : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
          </header>
        )}
        <main
          className={cn(
            "min-h-0 min-w-0 flex-1 overflow-x-hidden scroll-pane",
            shellHero || persona === "client"
              ? "overflow-y-auto overscroll-contain px-0 py-0"
              : layout === "workspace"
                ? "overflow-y-auto overscroll-contain px-4 py-5 lg:px-6"
                : "px-4 py-5 lg:px-6",
            !shellHero && persona !== "client" && "px-5 py-6 lg:px-7",
          )}
        >
          {persona === "client" || (persona === "vendor" && shellHero) ? (
            <ShipperChromeProvider user={user} actions={actions} portal={persona === "vendor" ? "vendor" : "client"}>
              {shellHero ? (
                <h1 className="sr-only">{title}</h1>
              ) : showClientLightHeader ? (
                <div className="mb-5 space-y-4">
                  <ShipperTopBar user={user} actions={actions} tone="light" portal="client" />
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{title}</h1>
                    {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
                  </div>
                </div>
              ) : null}
              <ClientMainSurface pathname={pathname}>{children}</ClientMainSurface>
            </ShipperChromeProvider>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
