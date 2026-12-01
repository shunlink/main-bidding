"use client";

import {
  BadgeCheck,
  Building2,
  Gauge,
  HandCoins,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  ClipboardList,
  FileText,
  Radio,
  Route,
  Truck,
  UserRound,
  Wallet,
  Warehouse,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ComponentType } from "react";

import { BrandMark } from "@/components/layout/brand-mark";
import type { BiddingNavItem, NavIconKey, Persona } from "@/components/layout/workspace-nav";
import { cn } from "@/lib/utils";

const ICONS: Record<NavIconKey, ComponentType<{ className?: string }>> = {
  desk: Gauge,
  dashboard: LayoutDashboard,
  carrier: HandCoins,
  invoices: FileText,
  profile: UserRound,
  overview: LayoutGrid,
  board: Route,
  fleet: Truck,
  emptyVehicle: Radio,
  trips: ClipboardList,
  payments: Wallet,
  vendorHome: Warehouse,
  verify: BadgeCheck,
  onboarding: Building2,
};

type SidebarProps = {
  nav: BiddingNavItem[];
  persona: Persona;
  brandHref: string;
  user: { name?: string | null; email?: string | null };
  signOutAction: () => Promise<void>;
};

function initials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.split("@")[0] || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function AppSidebar({ nav, persona, brandHref, user, signOutAction }: SidebarProps) {
  return (
    <aside className="relative hidden h-dvh w-[260px] shrink-0 flex-col overflow-hidden border-r border-border bg-surface lg:flex">
      {persona === "vendor" ? (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklab,var(--brand)_12%,transparent),transparent_70%)]" />
      ) : null}
      {persona === "client" ? (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklab,var(--brand)_14%,transparent),transparent_70%)]" />
      ) : null}

      <div className="relative px-5 pb-8 pt-6">
        <BrandMark href={brandHref} persona={persona} />
      </div>

      <nav className="relative flex-1 space-y-2 overflow-hidden px-3 pb-4" aria-label="Workspace">
        <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
          Workspace
        </p>
        {nav.map((item, index) => {
          const Icon = item.icon ? ICONS[item.icon] : LayoutGrid;
          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04, duration: 0.25 }}
            >
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors duration-200",
                item.active
                  ? "text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {item.active ? (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                  transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
                />
              ) : null}
              {item.active ? (
                <motion.span
                  layoutId="sidebar-active-bar"
                  className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand shadow-[0_0_12px_color-mix(in_oklab,var(--brand)_50%,transparent)]"
                />
              ) : null}
              <Icon
                className={cn(
                  "relative size-[18px] transition-all duration-200",
                  item.active
                    ? "text-brand"
                    : "text-muted-foreground group-hover:text-brand group-hover:scale-110",
                )}
              />
              <span className="relative">{item.label}</span>
            </Link>
            </motion.div>
          );
        })}
      </nav>

      <div className="relative space-y-3 border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-xs font-bold text-brand">
            {initials(user.name, user.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name ?? "Account"}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-destructive"
              title="Sign out"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

/** Compact horizontal navigation for screens narrower than the sidebar breakpoint. */
export function MobileNav({
  nav,
  persona,
  brandHref,
  signOutAction,
}: Omit<SidebarProps, "user">) {
  return (
    <div className="border-b border-border bg-surface lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <BrandMark href={brandHref} persona={persona} />
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </form>
      </div>
      <nav className="flex gap-2 overflow-x-auto px-3 pb-3 pt-1" aria-label="Workspace">
        {nav.map((item) => {
          const Icon = item.icon ? ICONS[item.icon] : LayoutGrid;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors",
                item.active
                  ? "bg-card text-foreground shadow-sm ring-1 ring-brand/30"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("size-3.5", item.active && "text-brand")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
