import type { ReactNode } from "react";

import { AppSidebar, MobileNav } from "@/components/layout/app-sidebar";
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

  async function signOutAction() {
    "use server";
    // Auth.js redirectTo is origin-absolute; include basePath explicitly.
    await signOut({ redirectTo: withBasePath("/login") });
  }

  return (
    <div
      className={cn(
        personaClassName(persona),
        "flex h-dvh flex-col bg-background text-foreground lg:flex-row",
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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/80 px-5 py-3.5 backdrop-blur lg:px-7">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight lg:text-xl">{title}</h1>
            {description ? (
              <p className="truncate text-xs text-muted-foreground lg:text-[13px]">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
        <main
          className={cn(
            "min-h-0 flex-1 scroll-pane",
            layout === "workspace"
              ? "overflow-y-auto overscroll-contain px-5 py-6 lg:px-7"
              : "px-5 py-6 lg:px-7",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
