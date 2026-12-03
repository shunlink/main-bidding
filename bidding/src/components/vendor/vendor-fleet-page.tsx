"use client";

import {
  ChevronDown,
  Loader2,
  MoreVertical,
  Plus,
  Search,
  Truck,
  UserRound,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { FleetRowSkeleton } from "@/components/loading/workspace-skeletons";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { MotionEmptyState } from "@/components/motion/motion-empty-state";
import { staggerDelay, transitionListItem } from "@/components/motion/tokens";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { FleetTruckVisual } from "@/components/vendor/fleet-truck-visual";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/status-pill";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import {
  createVendorDriver,
  createVendorVehicle,
  fetchVendorDrivers,
  fetchVendorVehicles,
} from "@/features/vendor/api";
import type { VendorDriver, VendorVehicle } from "@/features/vendor/types";
import { clientAssets } from "@/lib/client-assets";
import { HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
import { cn } from "@/lib/utils";

type FleetTab = "TRUCKS" | "DRIVERS";
type SortKey = "newest" | "name";

function ErrorBanner({ message }: { message: string }) {
  return <AttentionAlert>{message}</AttentionAlert>;
}

export function VendorFleetPage({ companyId }: { companyId: string }) {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<FleetTab>("TRUCKS");
  const [vehicles, setVehicles] = useState<VendorVehicle[] | null>(null);
  const [drivers, setDrivers] = useState<VendorDriver[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState<"vehicle" | "driver" | null>(null);
  const [showAddTruck, setShowAddTruck] = useState(false);
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [search, setSearch] = useState("");
  const [bodyFilter, setBodyFilter] = useState<string>("ALL");
  const [sort, setSort] = useState<SortKey>("newest");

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

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) setSearch(q);
  }, [searchParams]);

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
    setShowAddTruck(false);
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
    setShowAddDriver(false);
    await loadFleet();
  }

  const filteredVehicles = useMemo(() => {
    if (!vehicles) return [];
    const q = search.trim().toLowerCase();
    let list = vehicles.filter((v) => {
      if (bodyFilter !== "ALL" && v.vehicleType !== bodyFilter) return false;
      if (!q) return true;
      const typeLabel = v.vehicleType
        ? (VEHICLE_TYPE_LABELS[v.vehicleType as keyof typeof VEHICLE_TYPE_LABELS] ?? v.vehicleType)
        : "";
      return (
        v.registration.toLowerCase().includes(q) || typeLabel.toLowerCase().includes(q)
      );
    });
    if (sort === "name") {
      list = [...list].sort((a, b) => a.registration.localeCompare(b.registration));
    } else {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return list;
  }, [vehicles, search, bodyFilter, sort]);

  const filteredDrivers = useMemo(() => {
    if (!drivers) return [];
    const q = search.trim().toLowerCase();
    let list = drivers.filter((d) => {
      if (!q) return true;
      return (
        d.fullName.toLowerCase().includes(q) ||
        (d.phone?.toLowerCase().includes(q) ?? false) ||
        (d.licenseNo?.toLowerCase().includes(q) ?? false)
      );
    });
    if (sort === "name") {
      list = [...list].sort((a, b) => a.fullName.localeCompare(b.fullName));
    } else {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return list;
  }, [drivers, search, sort]);

  return (
    <VendorPageShell
      showHero={false}
      eyebrow="Fleet"
      title="Fleet"
      contentClassName="space-y-5"
      heroChildren={
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FEF9C3]/75 text-[#CA8A04] shadow-2xs">
            <Truck className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Fleet
            </h1>
            <p className="truncate text-xs text-slate-500">
              Manage your trucks and drivers for load allocation.
            </p>
          </div>
        </div>
      }
    >
      {error ? <ErrorBanner message={error} /> : null}
      <AnimatePresence>
        {message ? (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "rounded-xl border px-3.5 py-2.5 text-sm",
              message.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-800",
            )}
            role="status"
          >
            {message.text}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="relative overflow-hidden rounded-3xl border border-[#0B132B]/85 bg-[#0B132B] text-white shadow-[0_20px_50px_-28px_rgba(11,19,43,0.7)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clientAssets.bannerTruck}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_54%] opacity-90 saturate-[1.06]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: HERO_NAVY_SWEEP_CARD }}
        />
        <div className="relative z-10 px-6 py-7 sm:px-8 sm:py-9">
          <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-[2rem]">
            Manage Your
            <span className="block text-[#FACC15]">Trucks &amp; Drivers</span>
          </h2>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-200/85">
            Keep your fleet details updated and ready for future load allocations.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setTab("TRUCKS");
              setSearch("");
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition",
              tab === "TRUCKS"
                ? "bg-[#FACC15] text-[#0F172A] shadow-2xs"
                : "border border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-50",
            )}
          >
            <Truck className="size-4" /> Trucks
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("DRIVERS");
              setSearch("");
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold transition",
              tab === "DRIVERS"
                ? "bg-[#FACC15] text-[#0F172A] shadow-2xs"
                : "border border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-50",
            )}
          >
            <Users className="size-4" /> Drivers
          </button>
        </div>

        {tab === "TRUCKS" ? (
          <Button
            type="button"
            className="h-10 rounded-full bg-[#FACC15] px-5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
            onClick={() => setShowAddTruck((v) => !v)}
          >
            <Plus className="size-4" /> Add Truck
          </Button>
        ) : (
          <Button
            type="button"
            className="h-10 rounded-full bg-[#FACC15] px-5 text-sm font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
            onClick={() => setShowAddDriver((v) => !v)}
          >
            <Plus className="size-4" /> Add Driver
          </Button>
        )}
      </div>

      {tab === "TRUCKS" && showAddTruck ? (
        <form
          onSubmit={handleAddVehicle}
          className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-5"
        >
          <Input
            label="Registration"
            name="registration"
            placeholder="MH12AB1234"
            required
            className="font-mono uppercase"
          />
          <div className="space-y-1.5">
            <label htmlFor="vehicleType" className="text-[13px] font-medium text-[#0F172A]">
              Body type
            </label>
            <select
              id="vehicleType"
              name="vehicleType"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus-visible:border-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
              defaultValue=""
            >
              <option value="">Select…</option>
              {VEHICLE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {VEHICLE_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="submit"
            className="h-11 rounded-full bg-[#FACC15] px-5 text-[#0F172A] hover:bg-[#eab308]"
            disabled={saving === "vehicle"}
          >
            {saving === "vehicle" ? <Loader2 className="animate-spin" /> : <Plus />}
            Save truck
          </Button>
        </form>
      ) : null}

      {tab === "DRIVERS" && showAddDriver ? (
        <form
          onSubmit={handleAddDriver}
          className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-5"
        >
          <Input label="Full name" name="fullName" placeholder="Ramesh Kumar" required />
          <Input label="Phone" name="phone" placeholder="10-digit mobile" />
          <Input label="Licence no." name="licenseNo" placeholder="MH1220190012345" className="font-mono" />
          <Button
            type="submit"
            className="h-11 rounded-full bg-[#FACC15] px-5 text-[#0F172A] hover:bg-[#eab308] sm:col-span-2 sm:w-fit"
            disabled={saving === "driver"}
          >
            {saving === "driver" ? <Loader2 className="animate-spin" /> : <Plus />}
            Save driver
          </Button>
        </form>
      ) : null}

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "TRUCKS"
                ? "Search by registration no. or body type"
                : "Search by name, phone or licence"
            }
            aria-label={tab === "TRUCKS" ? "Search trucks" : "Search drivers"}
            className="h-11 w-full rounded-2xl border border-slate-200/60 bg-white/30 pl-10 pr-4 text-sm text-[#0F172A] shadow-2xs backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/60 focus-visible:outline-none"
          />
        </div>

        {tab === "TRUCKS" ? (
          <div className="space-y-1">
            <label htmlFor="fleet-body-filter" className="block px-1 text-[11px] font-medium text-slate-500">
              Body Type
            </label>
            <div className="relative">
              <select
                id="fleet-body-filter"
                aria-label="Body type filter"
                value={bodyFilter}
                onChange={(e) => setBodyFilter(e.target.value)}
                className="h-11 min-w-[9.5rem] appearance-none rounded-2xl border border-slate-200/90 bg-white py-0 pl-4 pr-9 text-xs font-semibold text-[#0F172A] shadow-2xs focus-visible:border-[#FACC15] focus-visible:outline-none"
              >
                <option value="ALL">All Types</option>
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {VEHICLE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        ) : null}

        <div className="space-y-1">
          <label htmlFor="fleet-sort-filter" className="block px-1 text-[11px] font-medium text-slate-500">
            Sort by
          </label>
          <div className="relative">
            <select
              id="fleet-sort-filter"
              aria-label="Sort fleet"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="h-11 min-w-[9.5rem] appearance-none rounded-2xl border border-slate-200/90 bg-white py-0 pl-4 pr-9 text-xs font-semibold text-[#0F172A] shadow-2xs focus-visible:border-[#FACC15] focus-visible:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="name">{tab === "TRUCKS" ? "Registration A–Z" : "Name A–Z"}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
      </div>

      <ul className="space-y-3">
        {tab === "TRUCKS" ? (
          vehicles === null ? (
            <FleetRowSkeleton count={3} />
          ) : filteredVehicles.length === 0 ? (
            <li className="rounded-3xl border border-slate-200/80 bg-white p-6">
              <MotionEmptyState
                title="No trucks match your filters"
                description="Add a truck to get started."
              />
            </li>
          ) : (
            filteredVehicles.map((vehicle, idx) => {
              const bodyLabel = vehicle.vehicleType
                ? (VEHICLE_TYPE_LABELS[vehicle.vehicleType as keyof typeof VEHICLE_TYPE_LABELS] ??
                  vehicle.vehicleType)
                : "Body type not set";
              return (
                <motion.li
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...transitionListItem, delay: staggerDelay(idx) }}
                >
                  <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/75 bg-white px-5 py-3.5 shadow-[0_8px_28px_-20px_rgba(15,23,42,0.18)] transition hover:border-[#FACC15]/45 hover:shadow-[0_14px_34px_-22px_rgba(15,23,42,0.22)]">
                    <span className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden">
                      <FleetTruckVisual variant="thumb" className="scale-105" />
                    </span>
                    <div className="min-w-[9rem] flex-1 sm:max-w-[16rem]">
                      <p className="font-mono text-base font-bold tracking-tight text-[#0F172A]">
                        {vehicle.registration.toUpperCase()}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">{bodyLabel}</p>
                    </div>
                    <div className="hidden min-w-0 flex-1 items-center gap-2.5 border-l border-slate-100 pl-6 text-sm font-medium text-slate-700 sm:flex">
                      <Truck className="size-4 shrink-0 text-slate-600" />
                      <span className="truncate">{bodyLabel}</span>
                    </div>
                    <div className="ml-auto flex items-center gap-2.5">
                      {!vehicle.isActive ? (
                        <StatusPill tone="muted">Inactive</StatusPill>
                      ) : null}
                      <button
                        type="button"
                        className="grid size-9 place-items-center rounded-full border border-slate-100 bg-slate-50/70 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                        aria-label={`More options for ${vehicle.registration}`}
                      >
                        <MoreVertical className="size-4" />
                      </button>
                    </div>
                  </article>
                </motion.li>
              );
            })
          )
        ) : drivers === null ? (
          <FleetRowSkeleton count={2} tall={false} />
        ) : filteredDrivers.length === 0 ? (
          <li className="rounded-3xl border border-slate-200/80 bg-white p-6">
            <MotionEmptyState
              title="No drivers match your filters"
              description="Add a driver to your fleet."
            />
          </li>
        ) : (
          filteredDrivers.map((driver, idx) => (
            <motion.li
              key={driver.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transitionListItem, delay: staggerDelay(idx) }}
            >
              <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/75 bg-white px-5 py-3.5 shadow-[0_8px_28px_-20px_rgba(15,23,42,0.18)] transition hover:border-[#FACC15]/45 hover:shadow-[0_14px_34px_-22px_rgba(15,23,42,0.22)]">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                  <UserRound className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-[#0F172A]">{driver.fullName}</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {[driver.phone, driver.licenseNo].filter(Boolean).join(" · ") ||
                      "No contact details"}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-2.5">
                  {!driver.isActive ? (
                    <StatusPill tone="muted">Inactive</StatusPill>
                  ) : null}
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-full border border-slate-100 bg-slate-50/70 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    aria-label={`More options for ${driver.fullName}`}
                  >
                    <MoreVertical className="size-4" />
                  </button>
                </div>
              </article>
            </motion.li>
          ))
        )}
      </ul>
    </VendorPageShell>
  );
}