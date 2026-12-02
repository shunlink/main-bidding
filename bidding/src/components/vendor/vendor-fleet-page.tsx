"use client";

import {
  ChevronDown,
  Layers,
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
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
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
import { cn } from "@/lib/utils";

type FleetTab = "TRUCKS" | "DRIVERS";
type SortKey = "newest" | "name";

function ErrorBanner({ message }: { message: string }) {
  return <AttentionAlert>{message}</AttentionAlert>;
}

function NumberPlate({ registration }: { registration: string }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md border-2 border-stone-900 bg-white text-stone-900 shadow-sm">
      <span className="flex flex-col items-center justify-center bg-blue-700 px-1 text-[7px] font-bold leading-none text-white">
        IND
      </span>
      <span className="px-2 py-0.5 font-mono text-sm font-bold tracking-[0.12em]">{registration.toUpperCase()}</span>
    </span>
  );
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
      eyebrow="Fleet"
      title="Manage your trucks and drivers for load allocation."
      contentClassName="space-y-5"
      titleIcon={<ShellTitleIcon icon={Truck} />}
    >
      {error ? <ErrorBanner message={error} /> : null}
      <AnimatePresence>
        {message ? (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm",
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

      <div className="relative overflow-hidden rounded-3xl border border-[#0B132B] bg-[#0B132B] text-white shadow-lg">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-4 bottom-0 top-0 w-[min(100%,22rem)] sm:w-[min(55%,28rem)]"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <FleetTruckVisual variant="hero" className="opacity-95 drop-shadow-[0_18px_40px_rgba(0,0,0,0.45)]" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/92 to-[#0B132B]/15" />
        <div className="relative z-10 px-6 py-8 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">Fleet desk</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Manage your <span className="text-[#FACC15]">trucks &amp; drivers</span>
          </h2>
          <p className="mt-2 max-w-lg text-sm text-slate-300">
            Keep your fleet details updated and ready for future load allocations.
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTab("TRUCKS");
                setSearch("");
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition",
                tab === "TRUCKS"
                  ? "bg-[#FACC15] text-[#0F172A]"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <Truck className="size-3.5" /> Trucks
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("DRIVERS");
                setSearch("");
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition",
                tab === "DRIVERS"
                  ? "bg-[#FACC15] text-[#0F172A]"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <Users className="size-3.5" /> Drivers
            </button>
          </div>
          {tab === "TRUCKS" ? (
            <Button
              type="button"
              className="rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
              onClick={() => setShowAddTruck((v) => !v)}
            >
              <Plus className="size-4" /> Add truck
            </Button>
          ) : (
            <Button
              type="button"
              className="rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
              onClick={() => setShowAddDriver((v) => !v)}
            >
              <Plus className="size-4" /> Add driver
            </Button>
          )}
        </header>

        {tab === "TRUCKS" && showAddTruck ? (
          <form
            onSubmit={handleAddVehicle}
            className="grid gap-3 border-b border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:px-5"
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
              className="h-11 rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308]"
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
            className="grid gap-3 border-b border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2 sm:px-5"
          >
            <Input label="Full name" name="fullName" placeholder="Ramesh Kumar" required />
            <Input label="Phone" name="phone" placeholder="10-digit mobile" />
            <Input label="Licence no." name="licenseNo" placeholder="MH1220190012345" className="font-mono" />
            <Button
              type="submit"
              className="h-11 rounded-full bg-[#FACC15] text-[#0F172A] hover:bg-[#eab308] sm:col-span-2 sm:w-fit"
              disabled={saving === "driver"}
            >
              {saving === "driver" ? <Loader2 className="animate-spin" /> : <Plus />}
              Save driver
            </Button>
          </form>
        ) : null}

        <div className="flex flex-wrap items-end gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === "TRUCKS"
                  ? "Search by registration no. or body type"
                  : "Search by name, phone or licence"
              }
              className="h-10 w-full rounded-full border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm focus-visible:border-[#FACC15]/50 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
            />
          </div>
          {tab === "TRUCKS" ? (
            <div className="relative">
              <select
                aria-label="Body type filter"
                value={bodyFilter}
                onChange={(e) => setBodyFilter(e.target.value)}
                className="h-10 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3 pr-8 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">All types</option>
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {VEHICLE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          ) : null}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Layers className="size-3.5 text-slate-400" />
            <div className="relative">
              <select
                aria-label="Sort fleet"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-10 appearance-none rounded-full border border-slate-200 bg-white py-0 pl-3 pr-8 text-xs font-semibold text-[#0F172A]"
              >
                <option value="newest">Newest first</option>
                <option value="name">{tab === "TRUCKS" ? "Registration A–Z" : "Name A–Z"}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        <ul className="space-y-3 p-4 sm:p-5">
          {tab === "TRUCKS" ? (
            vehicles === null ? (
              <FleetRowSkeleton count={3} />
            ) : filteredVehicles.length === 0 ? (
              <li>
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
                    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#FACC15]/35">
                      <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-1">
                        <FleetTruckVisual variant="thumb" className="scale-110" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <NumberPlate registration={vehicle.registration} />
                        <p className="mt-2 text-sm font-semibold text-[#0F172A]">{bodyLabel}</p>
                      </div>
                      <div className="hidden items-center gap-2 text-xs font-medium text-slate-600 sm:flex">
                        <Truck className="size-4 text-[#CA8A04]" />
                        {bodyLabel}
                      </div>
                      <StatusPill tone={vehicle.isActive ? "success" : "muted"}>
                        {vehicle.isActive ? "Active" : "Inactive"}
                      </StatusPill>
                      <button
                        type="button"
                        className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
                        aria-label="More options"
                      >
                        <MoreVertical className="size-4" />
                      </button>
                    </article>
                  </motion.li>
                );
              })
            )
          ) : drivers === null ? (
            <FleetRowSkeleton count={2} tall={false} />
          ) : filteredDrivers.length === 0 ? (
            <li>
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
                <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-[#FACC15]/35">
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#FACC15]/15 text-[#0F172A]">
                    <UserRound className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-[#0F172A]">{driver.fullName}</p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {[driver.phone, driver.licenseNo].filter(Boolean).join(" · ") ||
                        "No contact details"}
                    </p>
                  </div>
                  <StatusPill tone={driver.isActive ? "success" : "muted"}>
                    {driver.isActive ? "Active" : "Inactive"}
                  </StatusPill>
                  <button
                    type="button"
                    className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
                    aria-label="More options"
                  >
                    <MoreVertical className="size-4" />
                  </button>
                </article>
              </motion.li>
            ))
          )}
        </ul>
      </section>
    </VendorPageShell>
  );
}