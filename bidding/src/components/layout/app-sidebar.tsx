"use client";

import {
  BadgeCheck,
  Building2,
  Gauge,
  HandCoins,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  ClipboardList,
  FileText,
  Package,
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
import { ClientAssetImage } from "@/components/ui/client-asset-image";
import type { BiddingNavItem, NavIconKey, Persona } from "@/components/layout/workspace-nav";
import { clientAssets } from "@/lib/client-assets";
import { SIDEBAR_WAVE_MASK } from "@/lib/hero-gradients";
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
  faq: HelpCircle,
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
  const consoleNav = persona === "client" || persona === "vendor";

  return (
    <aside
      className={cn(
        "relative hidden h-dvh shrink-0 flex-col overflow-hidden lg:flex",
        consoleNav
          ? "w-[230px] bg-[#0B132B] text-white"
          : "w-[248px] border-r border-border bg-surface",
      )}
    >
      {consoleNav ? (
        <>
          <ClientAssetImage
            src={clientAssets.sidebarGlowWave}
            alt="Sidebar background"
            decorative
            width={460}
            height={900}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: SIDEBAR_WAVE_MASK }}
          />
        </>
      ) : null}

      <div className="relative space-y-4 px-5 pb-6 pt-6">
        <BrandMark href={brandHref} persona={persona} />
        {persona === "client" ? (
          <span className="inline-flex w-full items-center gap-2 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-[13px] font-medium text-[#FACC15]">
            <Package className="size-4 text-[#FACC15]" />
            Shipper Console
          </span>
        ) : persona === "vendor" ? (
          <span className="inline-flex w-full items-center gap-2 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-[13px] font-medium text-[#FACC15]">
            <Warehouse className="size-4 text-[#FACC15]" />
            Carrier desk
          </span>
        ) : null}
      </div>

      <nav className="relative flex-1 space-y-1 overflow-hidden px-3 pb-4" aria-label="Workspace">
        {consoleNav ? null : (
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
            Workspace
          </p>
        )}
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
                consoleNav
                  ? item.active
                    ? "font-semibold text-[#0F172A]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                  : item.active
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {item.active ? (
                <motion.span
                  layoutId="sidebar-active"
                  className={cn(
                    "absolute inset-0 rounded-xl shadow-sm",
                    consoleNav ? "bg-[#FACC15] shadow-sm" : "border border-border bg-card",
                  )}
                  transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
                />
              ) : null}
              {item.active && !consoleNav ? (
                <motion.span
                  layoutId="sidebar-active-bar"
                  className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand shadow-[0_0_12px_color-mix(in_oklab,var(--brand)_50%,transparent)]"
                />
              ) : null}
              <Icon
                className={cn(
                  "relative size-[18px] transition-all duration-200",
                  consoleNav
                    ? item.active
                      ? "text-[#0F172A]"
                      : "text-slate-300 group-hover:text-white"
                    : item.active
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

      <div className={cn("relative space-y-3 p-3", !consoleNav && "border-t border-border")}>
        <div
          className={cn(
            "relative flex items-center gap-3 rounded-xl p-2.5",
            consoleNav ? "bg-white/[0.06]" : "border border-border bg-card",
          )}
        >
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-lg text-xs font-bold",
              consoleNav ? "bg-[#f5c518] text-[#1a1400]" : "bg-brand/15 text-brand",
            )}
          >
            {initials(user.name, user.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className={cn("truncate text-sm font-semibold", consoleNav && "text-white")}>{user.name ?? "Account"}</p>
            <p className={cn("truncate text-xs", consoleNav ? "text-white/50" : "text-muted-foreground")}>{user.email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className={cn(
                "rounded-md p-1.5 transition",
                consoleNav
                  ? "text-white/55 hover:bg-white/10 hover:text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-destructive",
              )}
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
    <div
      className={cn(
        "relative shrink-0 overflow-hidden border-b lg:hidden",
        persona === "client" || persona === "vendor"
          ? "border-[#0B132B] bg-[#0B132B] text-white"
          : "border-border bg-surface",
      )}
    >
      {persona === "client" || persona === "vendor" ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- static sidebar art */}
          <img
            src={clientAssets.sidebarGlowWave}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right-bottom opacity-70"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#0B132B]/80" />
        </>
      ) : null}
      <div className="relative flex items-center justify-between px-4 py-3">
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
      <nav className="relative flex gap-2 overflow-x-auto px-3 pb-3 pt-1" aria-label="Workspace">
        {nav.map((item) => {
          const Icon = item.icon ? ICONS[item.icon] : LayoutGrid;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors",
                persona === "client" || persona === "vendor"
                  ? item.active
                    ? "bg-[#f5c518] text-[#1a1400]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                  : item.active
                    ? "bg-card text-foreground shadow-sm ring-1 ring-brand/30"
                    : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "size-3.5",
                  item.active && persona !== "client" && persona !== "vendor" && "text-brand",
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
