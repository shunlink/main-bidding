"use client";

import { ChevronDown, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { useShipperChrome } from "@/components/layout/shipper-chrome";
import { ClientAssetImage } from "@/components/ui/client-asset-image";
import { clientAssets } from "@/lib/client-assets";
import {
  HERO_BOTTOM_MIST_CANVAS,
  HERO_NAVY_SWEEP_CARD,
  HERO_NAVY_SWEEP_SHELL,
  HERO_TOP_VIGNETTE,
} from "@/lib/hero-gradients";
import { cn } from "@/lib/utils";

function initials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.split("@")[0] || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function ShipperTopBar({
  user,
  actions,
  leftSlot,
  tone = "overlay",
  portal = "client",
}: {
  user: { name?: string | null; email?: string | null };
  actions?: ReactNode;
  leftSlot?: ReactNode;
  tone?: "overlay" | "light";
  portal?: "client" | "vendor";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const overlay = tone === "overlay";
  const displayName = user.name?.trim() || user.email?.split("@")[0] || "Account";
  const vendor = portal === "vendor";
  const fleetSearch = pathname.includes("/vendor/fleet");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const search = query.trim();
    const params = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    if (search) params.set("search", search);
    else params.delete("search");
    params.delete("page");
    const qs = params.toString();
    if (vendor && fleetSearch) {
      router.push(qs ? `/vendor/fleet?${qs}` : "/vendor/fleet");
      return;
    }
    if (vendor) {
      router.push(qs ? `/vendor/requirements?${qs}` : "/vendor/requirements");
      return;
    }
    router.push(qs ? `/client/requirements?${qs}` : "/client/requirements");
  }

  if (overlay) {
    return (
      <div
        className={cn(
          "flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-3 lg:gap-4",
          leftSlot ? "sm:justify-between" : "sm:justify-end",
        )}
      >
        {leftSlot ? (
          <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2.5">{leftSlot}</div>
        ) : null}

        <div
          className={cn(
            "flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3 lg:gap-4",
            leftSlot ? "w-full sm:w-auto sm:flex-1" : "w-full",
          )}
        >
          <form
            onSubmit={onSearch}
            className="relative w-full min-w-0 sm:w-[min(100%,21rem)] lg:w-80 xl:w-[24rem]"
          >
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/55"
              strokeWidth={1.75}
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                vendor
                  ? fleetSearch
                    ? "Search trucks, drivers or registration no…"
                    : "Search loads, lanes, or trip ID..."
                  : "Search requirements, lanes, carriers..."
              }
              aria-label={vendor ? "Search vendor workspace" : "Search requirements"}
              className="h-9 w-full rounded-full border border-white/30 bg-white/30 pl-9 pr-16 text-[13px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md placeholder:text-slate-100/85 focus-visible:border-white/50 focus-visible:bg-white/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/30 bg-white/30 px-2 py-0.5 font-mono text-[10px] font-medium text-white sm:inline-flex">
              Ctrl + K
            </kbd>
          </form>

          <div className="flex shrink-0 items-center justify-end gap-3 sm:gap-4">
            {actions ? (
              <div className="hidden items-center gap-2 lg:flex [&_a]:focus-visible:outline-none">
                {actions}
              </div>
            ) : null}
            <div
              className="flex max-w-[12rem] items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1 pl-1 pr-2.5 backdrop-blur-sm sm:max-w-none"
              aria-label={`Signed in as ${displayName}`}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#FACC15] text-[10px] font-bold text-[#0F172A]">
                {initials(user.name, user.email)}
              </span>
              <span className="hidden truncate text-[13px] font-medium text-white sm:inline">
                {displayName}
              </span>
              <ChevronDown className="hidden size-3.5 text-white/60 sm:inline" aria-hidden />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      {leftSlot ? (
        <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2.5">
          {leftSlot}
        </div>
      ) : null}
      <div
        className={cn(
          "flex min-w-0 items-center justify-end gap-2.5",
          leftSlot ? "w-full sm:w-auto sm:flex-1 sm:max-w-[33rem]" : "w-full flex-1",
        )}
      >
        <form onSubmit={onSearch} className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              vendor
                ? fleetSearch
                  ? "Search trucks, drivers or registration no…"
                  : pathname.includes("/vendor/payments")
                    ? "Search loads, trips, or payment ID..."
                    : "Search loads, lanes, or trip ID..."
                : "Search requirements, lanes, or IDs..."
            }
            aria-label={vendor ? "Search vendor workspace" : "Search requirements"}
            className="h-10 w-full rounded-full border border-slate-200/60 bg-white/30 pl-10 pr-16 text-sm text-slate-900 backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/50 focus-visible:outline-none"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-slate-200/60 bg-white/30 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 backdrop-blur-sm sm:inline-flex">
            Ctrl + K
          </kbd>
        </form>
        {actions ? <div className="hidden items-center lg:flex">{actions}</div> : null}
        <span className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-slate-200/90 bg-white pl-1.5 pr-3 shadow-2xs">
          <span className="grid size-7 place-items-center rounded-full bg-[#FACC15] text-[11px] font-bold text-[#0F172A]">
            {initials(user.name, user.email)}
          </span>
          <span className="hidden max-w-[9rem] truncate text-xs font-semibold text-slate-800 sm:inline">
            {displayName}
          </span>
          <ChevronDown className="hidden size-3.5 text-slate-400 sm:inline" />
        </span>
      </div>
    </div>
  );
}

export function ShipperHero({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  children,
  heroAside,
  compact = false,
  titleIcon,
  variant = "card",
  titleLineClamp = false,
  heroFooter,
}: {
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Optional widget placed cleanly in the right sky half of `shell` hero on desktop. */
  heroAside?: ReactNode;
  compact?: boolean;
  titleIcon?: ReactNode;
  /** `shell` = full-bleed requirements header; `card` = rounded dashboard hero. */
  variant?: "card" | "shell";
  /** Clamp long dynamic titles (detail pages). */
  titleLineClamp?: boolean;
  heroFooter?: ReactNode;
}) {
  const chrome = useShipperChrome();
  const shell = variant === "shell";
  const showEyebrow = Boolean(eyebrow) && !(shell && titleIcon);

  return (
    <section
      className={cn(
        "relative overflow-hidden bg-[#0B132B] text-white",
        shell
          ? "shrink-0 min-h-[232px] lg:min-h-[264px]"
          : "rounded-[28px] bg-gradient-to-br from-[#0B132B] to-[#111D3B] shadow-[0_24px_60px_-36px_rgba(7,20,51,0.85)]",
      )}
    >
      <ClientAssetImage
        src={clientAssets.bannerTruck}
        alt="ShunLink freight hero"
        decorative
        fill
        sizes="100vw"
        className={cn(
          "pointer-events-none object-cover",
          shell
            ? "object-[78%_54%] saturate-[1.08] contrast-[1.03]"
            : "object-[76%_50%] saturate-[1.05] opacity-90",
        )}
      />
      {/* Left-to-right non-linear navy sweep fading seamlessly into the truck highway scene */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: shell ? HERO_NAVY_SWEEP_SHELL : HERO_NAVY_SWEEP_CARD }}
      />
      {/* Eased top chrome vignette blending search bar and user pill into sky */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-36"
        style={{ background: HERO_TOP_VIGNETTE }}
      />
      {shell ? (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-[5]",
            heroFooter ? "h-20 sm:h-24" : "h-28 sm:h-36",
          )}
          style={{ background: HERO_BOTTOM_MIST_CANVAS }}
        />
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-36 w-56 bg-[radial-gradient(ellipse_at_bottom_left,rgba(245,166,35,0.2),transparent_72%)]"
        />
      )}
      <div
        className={cn(
          "relative z-10",
          shell
            ? cn(
                "mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-5 lg:gap-6 lg:px-8 lg:pt-6",
                heroFooter ? "pb-12 lg:pb-14" : "pb-14 lg:pb-16",
              )
            : cn(
                "flex flex-col",
                compact
                  ? "min-h-[188px] gap-4 p-5"
                  : "min-h-[244px] gap-6 p-5 sm:p-7",
              ),
        )}
      >
        <ShipperTopBar
          user={chrome.user}
          actions={chrome.actions}
          tone="overlay"
          portal={chrome.portal ?? "client"}
        />
        <div
          className={cn(
            shell && "flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between",
          )}
        >
          <div className={cn(shell ? "relative z-10 flex min-w-0 max-w-2xl flex-col gap-5" : undefined)}>
            <header className={cn(shell ? "flex min-w-0 flex-col gap-4" : "max-w-xl px-0")}>
              {showEyebrow ? (
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FACC15]/25 bg-[#FACC15]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FACC15]">
                  {eyebrowIcon ?? (
                    <span className="size-1.5 rounded-full bg-[#FACC15] shadow-[0_0_8px_rgba(250,204,21,0.65)]" aria-hidden />
                  )}
                  {eyebrow}
                </span>
              ) : null}
              <div className="flex items-start gap-4">
                {titleIcon ? (
                  <span
                    className={cn(
                      "grid size-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-none backdrop-blur-sm [&_img]:brightness-0 [&_img]:invert [&_img]:opacity-90",
                      !shell && "mt-0.5 size-12 rounded-xl",
                    )}
                  >
                    {titleIcon}
                  </span>
                ) : null}
                <div className="min-w-0 pt-0.5">
                  <h1
                    className={cn(
                      "font-bold tracking-tight text-white",
                      shell
                        ? "text-[1.875rem] leading-tight sm:text-[2.125rem] lg:text-[2.25rem]"
                        : compact
                          ? "text-[28px] leading-tight"
                          : "mt-1 text-3xl leading-tight sm:text-4xl",
                      titleLineClamp && "line-clamp-2",
                    )}
                  >
                    {title}
                  </h1>
                  {description ? (
                    <p
                      className={cn(
                        "mt-2 text-sm leading-relaxed text-slate-300/95",
                        shell ? "max-w-xl text-[15px]" : "max-w-lg",
                      )}
                    >
                      {description}
                    </p>
                  ) : null}
                </div>
              </div>
            </header>
            {shell && children ? <div className="flex flex-wrap gap-3">{children}</div> : null}
          </div>
          {!shell && children ? (
            <div className={cn("mt-5 flex flex-wrap gap-3 max-w-xl")}>{children}</div>
          ) : null}
          {shell && heroAside ? <div className="relative z-10">{heroAside}</div> : null}
        </div>
        {shell && heroFooter ? <div className="relative z-10 pt-1">{heroFooter}</div> : null}
      </div>
    </section>
  );
}
