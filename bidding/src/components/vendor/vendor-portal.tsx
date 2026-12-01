"use client";

import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Filter,
  Loader2,
  Plus,
  Radar,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { GlowCard } from "@/components/aceternity/glow-card";
import { NumberTicker } from "@/components/aceternity/number-ticker";
import { VendorPortalHeroDecor } from "@/components/layout/portal-hero-decor";
import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { VendorAuctionCountdown } from "@/components/bids/vendor-auction-countdown";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import {
  createVendorDriver,
  createVendorVehicle,
  fetchVendorDrivers,
  fetchVendorRequirements,
  fetchVendorSummary,
  fetchVendorVehicles,
} from "@/features/vendor/api";
import type {
  VendorDashboardSummary,
  VendorDiscoveryListQuery,
  VendorDiscoveryListResult,
  VendorDriver,
  VendorVehicle,
} from "@/features/vendor/types";
import { formatDate, formatRelative } from "@/lib/format";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

function isFreshLoad(publishedAt: string | null | undefined) {
  if (!publishedAt) return false;
  const ageMs = Date.now() - new Date(publishedAt).getTime();
  return ageMs >= 0 && ageMs < 2 * 60 * 60 * 1000;
}

type VendorPortalProps = {
  companyId: string;
  initialView: "dashboard" | "fleet" | "requirements";
  initialMatchFleet?: boolean;
};

export function VendorPortal({ companyId, initialView, initialMatchFleet }: VendorPortalProps) {
  if (initialView === "fleet") return <VendorFleet companyId={companyId} />;
  if (initialView === "requirements") {
    return (
      <VendorLoadBoard companyId={companyId} initialMatchFleet={initialMatchFleet} />
    );
  }
  return <VendorDashboard companyId={companyId} />;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Carrier home                                                        */
/* ------------------------------------------------------------------ */

function VendorDashboard({ companyId }: { companyId: string }) {
  const [summary, setSummary] = useState<VendorDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const result = await fetchVendorSummary(companyId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setSummary(result.data);
    })();
  }, [companyId]);

  if (error) return <ErrorBanner message={error} />;
  if (!summary) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        <div className="h-48 animate-pulse rounded-2xl bg-muted md:col-span-4" />
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="h-32 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }

  const approved = summary.onboarding.status === "APPROVED" && summary.onboarding.companyStatus === "ACTIVE";

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklab,var(--brand)_18%,transparent),transparent_60%),var(--card)] p-7 md:p-9 shadow-sm"
      >
        <VendorPortalHeroDecor />
        <div className="relative max-w-xl">
          <StatusPill tone={approved ? "success" : "warning"} pulse={approved}>
            {approved ? "Cleared for bidding" : "Onboarding in progress"}
          </StatusPill>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            <NumberTicker value={summary.discovery.publishedLoads} className="text-brand" /> loads are live on the board
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Filter to your fleet, quote your rate and negotiate directly with shippers.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild variant="brand" size="lg" className="min-w-[220px] shadow-[0_10px_28px_-8px_#f5d33c] ring-1 ring-[#e8c030]/50">
              <Link href={linkPath("/vendor/requirements?match=1")}>
                <Radar className="size-4" /> Find loads for my fleet
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href={linkPath("/vendor/requirements")}>Browse all loads</Link>
            </Button>
          </div>
        </div>
      </motion.section>

      {!approved ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
          <span className="flex items-center gap-2 text-warning">
            <AlertTriangle className="size-4" /> Complete onboarding approval to unlock fleet management and bidding.
          </span>
          <Button asChild size="sm" variant="outline">
            <Link href={linkPath("/onboarding")}>Continue onboarding</Link>
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard icon={<Route />} label="Live loads" value={summary.discovery.publishedLoads} hint="On your load board" accent delay={0} />
        <KpiCard icon={<Truck />} label="Active trucks" value={summary.fleet.activeVehicles} hint={`${summary.fleet.vehicles} registered`} delay={0.05} />
        <KpiCard icon={<Users />} label="Drivers" value={summary.fleet.drivers} hint="On file" delay={0.1} />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <GlowCard className="h-full p-5">
          <span className="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
            <ShieldCheck className="size-5" />
          </span>
          <p className="mt-4 text-xs font-medium text-muted-foreground">Verification</p>
          <div className="mt-1.5">
            <StatusPill tone={toneForStatus(summary.onboarding.status)}>{humanizeStatus(summary.onboarding.status)}</StatusPill>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Company: {humanizeStatus(summary.onboarding.companyStatus)}</p>
        </GlowCard>
        </motion.div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <QuickAction href={linkPath("/vendor/fleet")} icon={<Plus />} title="Add a truck or driver" body="Keep your fleet ready so matching loads surface first." />
        <QuickAction href={linkPath("/vendor/requirements")} icon={<Sparkles />} title="Respond to counters" body="Open the load board to see bids that are waiting on you." />
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  hint,
  accent,
  delay = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  accent?: boolean;
  delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35 }}>
    <GlowCard className="h-full p-5">
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl [&_svg]:size-5",
          accent ? "bg-brand text-brand-foreground shadow-[0_8px_20px_-8px_var(--brand)]" : "bg-muted text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <p className="mt-4 text-xs font-medium text-muted-foreground">{label}</p>
      <NumberTicker value={value} className="mt-0.5 block text-3xl font-bold" />
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </GlowCard>
    </motion.div>
  );
}

function QuickAction({ href, icon, title, body }: { href: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_12px_32px_-16px_var(--brand)]">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand [&_svg]:size-5">{icon}</span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{body}</span>
      </span>
      <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-brand" />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Fleet                                                               */
/* ------------------------------------------------------------------ */

function VendorFleet({ companyId }: { companyId: string }) {
  const [vehicles, setVehicles] = useState<VendorVehicle[] | null>(null);
  const [drivers, setDrivers] = useState<VendorDriver[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState<"vehicle" | "driver" | null>(null);

  const loadFleet = useCallback(async () => {
    const [vehicleResult, driverResult] = await Promise.all([
      fetchVendorVehicles(companyId),
      fetchVendorDrivers(companyId),
    ]);
    if (!vehicleResult.ok) {
      setError(vehicleResult.message);
      return;
    }
    if (!driverResult.ok) {
      setError(driverResult.message);
      return;
    }
    setError(null);
    setVehicles(vehicleResult.data);
    setDrivers(driverResult.data);
  }, [companyId]);

  useEffect(() => {
    void loadFleet();
  }, [loadFleet]);

  async function handleAddVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setMessage(null);
    setSaving("vehicle");
    const form = new FormData(formElement);
    const result = await createVendorVehicle(companyId, {
      registration: String(form.get("registration") ?? ""),
      vehicleType: String(form.get("vehicleType") ?? "") || undefined,
    });
    setSaving(null);
    if (!result.ok) {
      setMessage({ tone: "error", text: result.message });
      return;
    }
    setMessage({ tone: "success", text: "Truck added to your fleet" });
    formElement.reset();
    await loadFleet();
  }

  async function handleAddDriver(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setMessage(null);
    setSaving("driver");
    const form = new FormData(formElement);
    const result = await createVendorDriver(companyId, {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? "") || undefined,
      licenseNo: String(form.get("licenseNo") ?? "") || undefined,
    });
    setSaving(null);
    if (!result.ok) {
      setMessage({ tone: "error", text: result.message });
      return;
    }
    setMessage({ tone: "success", text: "Driver added" });
    formElement.reset();
    await loadFleet();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {error ? <ErrorBanner message={error} /> : null}
      <AnimatePresence>
        {message ? (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm",
              message.tone === "success" ? "border-success/30 bg-success/10 text-success" : "border-destructive/30 bg-destructive/10 text-destructive",
            )}
            role="status"
          >
            {message.text}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-border bg-card">
          <header className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <Truck className="size-4 text-brand" /> Trucks
              <span className="rounded-md bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">{vehicles?.length ?? 0}</span>
            </h2>
          </header>
          <form onSubmit={handleAddVehicle} className="grid gap-3 border-b border-border bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Input label="Registration" name="registration" placeholder="MH12AB1234" required className="font-mono uppercase" />
            <div className="space-y-1.5">
              <label htmlFor="vehicleType" className="text-[13px] font-medium text-foreground/85">Body type</label>
              <select id="vehicleType" name="vehicleType" className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:border-brand focus-visible:outline-none" defaultValue="">
                <option value="">Select…</option>
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>{VEHICLE_TYPE_LABELS[type]}</option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="brand" className="h-11" disabled={saving === "vehicle"}>
              {saving === "vehicle" ? <Loader2 className="animate-spin" /> : <Plus />} Add truck
            </Button>
          </form>
          <ul className="grid gap-3 p-4 sm:grid-cols-2">
            {vehicles === null
              ? [0, 1].map((idx) => <li key={idx} className="h-20 animate-pulse rounded-xl bg-muted" />)
              : vehicles.map((vehicle, idx) => (
                  <motion.li
                    key={vehicle.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <div className="min-w-0">
                      <NumberPlate registration={vehicle.registration} />
                      <p className="mt-2 text-xs text-muted-foreground">
                        {vehicle.vehicleType ? (VEHICLE_TYPE_LABELS[vehicle.vehicleType as keyof typeof VEHICLE_TYPE_LABELS] ?? vehicle.vehicleType) : "Body type not set"}
                      </p>
                    </div>
                    <StatusPill tone={vehicle.isActive ? "success" : "muted"}>{vehicle.isActive ? "Active" : "Inactive"}</StatusPill>
                  </motion.li>
                ))}
            {vehicles?.length === 0 ? (
              <li className="col-span-full py-8 text-center text-sm text-muted-foreground">No trucks yet — add your first above.</li>
            ) : null}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card">
          <header className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 font-semibold">
              <Users className="size-4 text-brand" /> Drivers
              <span className="rounded-md bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">{drivers?.length ?? 0}</span>
            </h2>
          </header>
          <form onSubmit={handleAddDriver} className="grid gap-3 border-b border-border bg-surface p-4 sm:grid-cols-2">
            <Input label="Full name" name="fullName" placeholder="Ramesh Kumar" required />
            <Input label="Phone" name="phone" placeholder="10-digit mobile" />
            <Input label="Licence no." name="licenseNo" placeholder="MH1220190012345" className="font-mono" />
            <Button type="submit" variant="brand" className="h-11 self-end" disabled={saving === "driver"}>
              {saving === "driver" ? <Loader2 className="animate-spin" /> : <Plus />} Add driver
            </Button>
          </form>
          <ul className="divide-y divide-border">
            {drivers === null
              ? [0, 1].map((idx) => <li key={idx} className="m-4 h-12 animate-pulse rounded-lg bg-muted" />)
              : drivers.map((driver) => (
                  <li key={driver.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="grid size-9 place-items-center rounded-full bg-brand/15 text-brand">
                      <UserRound className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{driver.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[driver.phone, driver.licenseNo].filter(Boolean).join(" · ") || "No contact details"}
                      </p>
                    </div>
                  </li>
                ))}
            {drivers?.length === 0 ? (
              <li className="py-8 text-center text-sm text-muted-foreground">No drivers on file yet.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}

/** Styled after an Indian HSRP number plate. */
function NumberPlate({ registration }: { registration: string }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md border-2 border-stone-900 bg-white text-stone-900 shadow-sm">
      <span className="flex flex-col items-center justify-center bg-blue-700 px-1 text-[7px] font-bold leading-none text-white">
        <span>IND</span>
      </span>
      <span className="px-2 py-0.5 font-mono text-sm font-bold tracking-[0.12em]">{registration.toUpperCase()}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Load board                                                          */
/* ------------------------------------------------------------------ */

const DEFAULT_DISCOVERY_QUERY: VendorDiscoveryListQuery = {
  search: "",
  vehicleType: "ALL",
  matchMyFleet: false,
  sortBy: "publishedAt",
  sortDir: "desc",
  page: 1,
  pageSize: 20,
};

function VendorLoadBoard({
  companyId,
  initialMatchFleet = false,
}: {
  companyId: string;
  initialMatchFleet?: boolean;
}) {
  const [query, setQuery] = useState<VendorDiscoveryListQuery>(() => ({
    ...DEFAULT_DISCOVERY_QUERY,
    matchMyFleet: initialMatchFleet,
  }));
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<VendorDiscoveryListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const openRequirement = useCallback(
    (id: string) => {
      router.push(
        linkPath(`/vendor/requirements/${id}?companyId=${encodeURIComponent(companyId)}`),
      );
    },
    [companyId, router],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const response = await fetchVendorRequirements(companyId, query);
      if (cancelled) return;
      setLoading(false);
      if (!response.ok) {
        setError(response.message);
        return;
      }
      setError(null);
      setResult(response.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId, query]);

  useEffect(() => {
    if (search === query.search) return;
    const id = window.setTimeout(() => setQuery((prev) => ({ ...prev, search, page: 1 })), 300);
    return () => window.clearTimeout(id);
  }, [search, query.search]);

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;

  return (
    <div className="pb-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col">
        <div className="relative mx-3 mt-2 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:mx-4">
          <VendorPortalHeroDecor className="opacity-80" />
          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Load board</p>
              <p className="mt-1 text-lg font-bold tracking-tight">Find lanes that fit your fleet</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-2.5 py-1 text-[11px] font-medium text-brand">
              <Radar className="size-3" /> Live auctions
            </span>
          </div>
        </div>
        <div className="space-y-3 border-b border-border p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search city, lane or material"
              aria-label="Search loads"
              className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
            />
          </div>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Vehicle type">
            {(["ALL", ...VEHICLE_TYPES] as const).map((type) => {
              const active = query.vehicleType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setQuery((prev) => ({ ...prev, vehicleType: type, page: 1 }))}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition",
                    active ? "border-brand bg-brand text-brand-foreground" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  )}
                >
                  {type === "ALL" ? "All" : VEHICLE_TYPE_LABELS[type]}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={query.matchMyFleet}
                onChange={(event) => setQuery((prev) => ({ ...prev, matchMyFleet: event.target.checked, page: 1 }))}
              />
              <span className="relative h-5 w-9 rounded-full bg-muted ring-1 ring-border transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-foreground/70 after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-4 peer-checked:after:bg-brand-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
              <Radar className="size-3.5 text-brand" /> Match my fleet
            </label>
            <select
              aria-label="Sort"
              value={`${query.sortBy}:${query.sortDir}`}
              onChange={(event) => {
                const [sortBy, sortDir] = event.target.value.split(":") as [VendorDiscoveryListQuery["sortBy"], VendorDiscoveryListQuery["sortDir"]];
                setQuery((prev) => ({ ...prev, sortBy, sortDir }));
              }}
              className="h-8 rounded-lg border border-input bg-card px-2 text-xs font-medium focus-visible:outline-none"
            >
              <option value="publishedAt:desc">Newest first</option>
              <option value="pickupAt:asc">Pickup soonest</option>
            </select>
          </div>
        </div>

        {error ? <div className="p-4"><ErrorBanner message={error} /></div> : null}

        <ul className="space-y-2 p-3" aria-busy={loading}>
          {loading && !result
            ? Array.from({ length: 6 }, (_, idx) => <li key={idx} className="h-28 animate-pulse rounded-xl bg-card" />)
            : result?.items.map((item, idx) => {
                const fresh = isFreshLoad(item.publishedAt);
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx, 8) * 0.03 }}
                  >
                    <button
                      type="button"
                      onClick={() => openRequirement(item.id)}
                      className={cn(
                        "group relative w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-200",
                        "border-border bg-card hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_12px_32px_-14px_var(--brand)]",
                        fresh && "surface-shimmer border-brand/30",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-success" /> Posted {formatRelative(item.publishedAt)}
                        </span>
                        <span className="flex flex-wrap items-center justify-end gap-2">
                          {item.auctionScheduledCloseAt ? (
                            <VendorAuctionCountdown
                              closesAt={item.auctionScheduledCloseAt}
                              variant="compact"
                            />
                          ) : null}
                          <span className="flex items-center gap-1">
                            <CalendarClock className="size-3" /> {formatDate(item.pickupAt)}
                          </span>
                        </span>
                      </div>
                      <RouteSummaryInline summary={item.routeSummary} className="mt-2 text-base font-bold tracking-tight" />
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.title}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="flex gap-1.5 text-[11px]">
                          <span className="rounded-md bg-brand/10 px-1.5 py-0.5 font-semibold text-brand">{VEHICLE_TYPE_LABELS[item.vehicleType]}</span>
                          <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">{item.quantity} {item.quantityUnit}</span>
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-brand">
                          Open auction <ArrowRight className="size-3" />
                        </span>
                      </div>
                    </button>
                  </motion.li>
                );
              })}
          {result && result.items.length === 0 ? (
            <li className="px-4 py-12 text-center">
              <Filter className="mx-auto size-6 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">No loads match these filters</p>
              <p className="mt-1 text-xs text-muted-foreground">Try another vehicle type or turn off fleet matching.</p>
            </li>
          ) : null}
        </ul>

        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            {loading && result ? <Loader2 className="size-3 animate-spin" /> : null}
            {result?.total ?? 0} loads · page {result?.page ?? 1}/{totalPages}
          </span>
          <span className="flex gap-1">
            <Button size="sm" variant="ghost" disabled={(result?.page ?? 1) <= 1} onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}>
              Prev
            </Button>
            <Button size="sm" variant="ghost" disabled={(result?.page ?? 1) >= totalPages} onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}>
              Next
            </Button>
          </span>
        </div>
      </div>
    </div>
  );
}
