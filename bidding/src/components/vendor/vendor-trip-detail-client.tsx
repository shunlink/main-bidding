"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Loader2,
  Truck,
  Upload,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { VendorTripLiveTracking } from "@/components/vendor/vendor-trip-live-tracking";
import { Button } from "@/components/ui/button";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { AttentionAlert } from "@/components/motion/focus-attention";
import {
  VendorTripProgressStepper,
  type TripMilestoneAt,
} from "@/components/vendor/vendor-trip-progress-stepper";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { clientAssets } from "@/lib/client-assets";
import { compactRouteFromSummary } from "@/lib/client-requirements/mappers";
import { HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
import { formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";
import { cn } from "@/lib/utils";

type DriverInfo = {
  name?: string;
  dlNumber?: string;
  phone?: string;
};

type AdvanceRequest = {
  id: string;
  requestNumber?: string;
  status: string;
  requestedAmount?: number;
  negotiatedAmount?: number | null;
  approvedAmount?: number | null;
};

type TripDetail = {
  kind?: "trip" | "indent";
  awaitingTrip?: boolean;
  id?: string;
  tripId?: string;
  lrNumber?: string;
  route?: string;
  routeSummary?: string;
  client?: string;
  clientName?: string;
  vehicle?: string;
  vehicleType?: string;
  driver?: DriverInfo | null;
  vendorRate?: number;
  vendorRateInr?: number;
  status?: string;
  displayStatus?: string;
  rawStatus?: string;
  podState?: string | null;
  latestPing?: {
    id: string;
    lat: number;
    lng: number;
    note?: string | null;
    source?: string;
    accuracyMeters?: number | null;
    recordedAt?: string;
  } | null;
  podUpload?: { allowed: boolean; message: string };
  milestoneAt?: TripMilestoneAt | null;
  advance?: {
    request: AdvanceRequest | null;
    canRequestAdvance?: boolean;
    advanceWindowClosedReason?: string | null;
  };
  indentNumber?: string | null;
};

type VendorTripDetailClientProps = {
  companyId: string;
  tripId: string;
  initialDetail: Record<string, unknown>;
  tripsListPath?: string;
};

function tripApiPath(tripId: string, suffix: string, companyId: string) {
  const params = new URLSearchParams({ companyId });
  return withBasePath(
    `/api/vendor/trips/${encodeURIComponent(tripId)}${suffix}?${params}`,
  );
}

function tripProgressIndexFromDetail(detail: TripDetail): number {
  const s = `${detail.rawStatus ?? ""} ${detail.displayStatus ?? detail.status ?? ""}`.toUpperCase();
  if (/(COMPLETED|DELIVERED|CLOSED|POD)/.test(s)) return 4;
  if (/(IN_TRANSIT|TRANSIT|LOADED|EN_ROUTE)/.test(s)) return 3;
  if (/(DISPATCHED|IN_PROGRESS|PLACED|LOADING|AT_LOAD)/.test(s)) return 2;
  if (/(AWARDED|ALLOCATED|ASSIGNED|CONFIRMED|PENDING)/.test(s)) return 1;
  return detail.tripId ? 2 : 1;
}

function asDetail(raw: Record<string, unknown>): TripDetail {
  return raw as TripDetail;
}

export function VendorTripDetailClient({
  companyId,
  tripId: routeTripId,
  initialDetail,
  tripsListPath = `/vendor/trips?companyId=${companyId}`,
}: VendorTripDetailClientProps) {
  const [detail, setDetail] = useState(() => asDetail(initialDetail));
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [advanceRemarks, setAdvanceRemarks] = useState("");
  const [advanceBusy, setAdvanceBusy] = useState(false);
  const [advanceMessage, setAdvanceMessage] = useState<string | null>(null);
  const [podBusy, setPodBusy] = useState(false);
  const [podMessage, setPodMessage] = useState<string | null>(null);
  const [reloadError, setReloadError] = useState<string | null>(null);

  const apiTripId = useMemo(
    () => detail.tripId ?? detail.id ?? routeTripId,
    [detail.id, detail.tripId, routeTripId],
  );

  const reload = useCallback(async () => {
    const response = await fetch(
      withBasePath(
        `/api/vendor/companies/${encodeURIComponent(companyId)}/tms/trips/${encodeURIComponent(routeTripId)}`,
      ),
      { credentials: "same-origin" },
    );
    const body = await parseJsonBody<Record<string, unknown>>(response);
    if (!response.ok) {
      setReloadError(messageFromApiBody(body, "Could not refresh trip details.", response.status));
      return;
    }
    setReloadError(null);
    if (body && typeof body === "object") setDetail(asDetail(body));
  }, [companyId, routeTripId]);

  async function submitAdvance(event: React.FormEvent) {
    event.preventDefault();
    const amount = Number(advanceAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setAdvanceMessage("Enter a valid advance amount.");
      return;
    }
    setAdvanceBusy(true);
    setAdvanceMessage(null);
    try {
      const response = await fetch(tripApiPath(apiTripId, "/advance", companyId), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          remarks: advanceRemarks.trim() || undefined,
        }),
      });
      const body = await parseJsonBody<{ error?: { message?: string } }>(response);
      if (!response.ok) {
        setAdvanceMessage(messageFromApiBody(body, "Advance request failed", response.status));
        return;
      }
      setAdvanceMessage("Advance request submitted.");
      setAdvanceAmount("");
      setAdvanceRemarks("");
      void reload();
    } finally {
      setAdvanceBusy(false);
    }
  }

  async function submitPod(front: File, back: File) {
    setPodBusy(true);
    setPodMessage(null);
    const form = new FormData();
    form.append("front", front);
    form.append("back", back);
    try {
      const response = await fetch(tripApiPath(apiTripId, "/pod", companyId), {
        method: "POST",
        credentials: "same-origin",
        body: form,
      });
      const body = await parseJsonBody<{ error?: { message?: string } }>(response);
      if (!response.ok) {
        setPodMessage(messageFromApiBody(body, "POD upload failed", response.status));
        return;
      }
      setPodMessage("POD uploaded successfully.");
      void reload();
    } finally {
      setPodBusy(false);
    }
  }

  const title = detail.lrNumber ?? detail.indentNumber ?? "Trip";
  const route = compactRouteFromSummary(detail.route ?? detail.routeSummary ?? "—");
  const progressStep = tripProgressIndexFromDetail(detail);
  const status = detail.displayStatus ?? detail.status ?? "—";
  const rawStatus = detail.rawStatus ?? status;
  const clientName = detail.clientName ?? detail.client ?? "—";
  const vendorRate = detail.vendorRateInr ?? detail.vendorRate;
  const podAllowed = detail.podUpload?.allowed ?? false;
  const podLockedMessage = detail.podUpload?.message;
  const advance = detail.advance;
  const canRequestAdvance = advance?.canRequestAdvance ?? false;
  const activeAdvance = advance?.request;
  const advanceBlockedReason = advance?.advanceWindowClosedReason;
  const awaitingTrip = detail.awaitingTrip === true || detail.kind === "indent" || !detail.tripId;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={linkPath(tripsListPath)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-[#0F172A]"
        >
          <ArrowLeft className="size-3.5" /> Back to Assigned Trips
        </Link>
        <StatusPill
          tone={toneForStatus(status)}
          pulse={/IN_TRANSIT|TRANSIT|DISPATCHED|IN_PROGRESS/i.test(`${status ?? ""}`)}
        >
          {humanizeStatus(status)}
        </StatusPill>
      </div>

      {reloadError ? (
        <AttentionAlert tone="warning">
          {reloadError}{" "}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => void reload()}
          >
            Retry
          </button>
        </AttentionAlert>
      ) : null}

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-28px_rgba(11,19,43,0.45)]">
        <div className="relative overflow-hidden bg-[#0B132B] px-6 py-6 text-white sm:px-7 sm:py-7">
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
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FACC15] backdrop-blur-sm">
                  Trip ID · {title}
                </span>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                  {humanizeStatus(status)}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-[1.85rem]">
                <RouteSummaryInline summary={route} />
              </h2>
              <p className="mt-1.5 text-xs text-slate-200/85">
                {clientName}
                {detail.vehicle ? ` · ${detail.vehicle}` : ""}
              </p>
            </div>

            {vendorRate != null ? (
              <div className="w-fit shrink-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md sm:text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FACC15]">
                  Your Freight
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums text-white sm:text-2xl">
                  {formatInr(String(vendorRate))}
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="border-t border-slate-100 bg-white px-5 py-5 sm:px-7">
          <VendorTripProgressStepper
            step={progressStep}
            milestones={detail.milestoneAt}
            className="max-w-none"
          />
        </div>
      </section>

      {awaitingTrip ? (
        <AttentionAlert tone="warning">
          Your load is assigned in operations. The trip (LR) will appear here once placement is
          confirmed — you can then request advances, track movement, and upload POD.
        </AttentionAlert>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard icon={Building2} label="Client" value={clientName} />
        <SummaryCard
          icon={Truck}
          label="Vehicle"
          value={
            detail.vehicle
              ? `${detail.vehicle}${detail.vehicleType ? ` · ${detail.vehicleType.replace(/_/g, " ")}` : ""}`
              : "—"
          }
        />
        <SummaryCard
          icon={Wallet}
          label="Your Freight"
          value={vendorRate != null ? formatInr(String(vendorRate)) : "—"}
        />
        <SummaryCard
          icon={UserRound}
          label="Driver"
          value={
            detail.driver
              ? `${detail.driver.name ?? "—"}${detail.driver.phone ? ` · ${detail.driver.phone}` : ""}`
              : "Not assigned"
          }
        />
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-5",
          !awaitingTrip && "lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)] lg:items-start",
        )}
      >
        {!awaitingTrip ? (
          <VendorTripLiveTracking
            tripId={apiTripId}
            companyId={companyId}
            rawTripStatus={rawStatus}
            initialPing={detail.latestPing}
          />
        ) : null}

        <div className="space-y-5">
          <section className="space-y-4 rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.25)] sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                <Wallet className="size-4.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Request Advance</h3>
                <p className="text-xs text-slate-500">
                  Request trip advance settlement directly from operations.
                </p>
              </div>
            </div>

            {activeAdvance && !canRequestAdvance ? (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-sm text-slate-700">
                <p className="font-semibold text-[#0F172A]">
                  {activeAdvance.requestNumber ?? "Advance"} · {humanizeStatus(activeAdvance.status)}
                </p>
                {activeAdvance.requestedAmount != null ? (
                  <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                    Requested {formatInr(String(activeAdvance.requestedAmount))}
                  </p>
                ) : null}
              </div>
            ) : null}

            {canRequestAdvance && !awaitingTrip ? (
              <form className="space-y-3" onSubmit={(e) => void submitAdvance(e)}>
                <label className="block text-xs font-semibold text-slate-700">
                  Amount (INR)
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Enter advance amount"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    className="mt-1.5 block h-11 w-full rounded-2xl border border-slate-200 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus-visible:border-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Remarks
                  <textarea
                    value={advanceRemarks}
                    onChange={(e) => setAdvanceRemarks(e.target.value)}
                    placeholder="Optional note for accounts team"
                    rows={2}
                    className="mt-1.5 block w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus-visible:border-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/25"
                  />
                </label>
                <Button
                  type="submit"
                  className="h-10 rounded-full bg-[#FACC15] px-5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
                  disabled={advanceBusy}
                >
                  {advanceBusy ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  Submit Advance Request
                  <ArrowRight className="size-3.5" />
                </Button>
              </form>
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-medium text-slate-600">
                {advanceBlockedReason ??
                  (activeAdvance
                    ? "An advance request is already in progress for this trip."
                    : "Advance is not available for this trip status yet.")}
              </p>
            )}

            {advanceMessage ? (
              <p className="text-xs font-medium text-slate-700">{advanceMessage}</p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.25)] sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                <Camera className="size-4.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Upload POD</h3>
                <p className="text-xs text-slate-500">
                  {podAllowed
                    ? "Front and back proof-of-delivery copies are required."
                    : podLockedMessage ?? "POD upload unlocks after delivery is confirmed in operations."}
                </p>
              </div>
            </div>

            {podAllowed && !awaitingTrip ? (
              <>
                <PodUploadForm busy={podBusy} onSubmit={submitPod} />
                {podMessage ? (
                  <p className="text-xs font-medium text-slate-700">{podMessage}</p>
                ) : null}
              </>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/75 bg-white p-4 shadow-[0_8px_28px_-20px_rgba(15,23,42,0.18)] transition hover:border-[#FACC15]/45">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
        <Icon className="size-4.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">{value}</p>
      </div>
    </div>
  );
}

function PodUploadForm({
  busy,
  onSubmit,
}: {
  busy: boolean;
  onSubmit: (front: File, back: File) => void;
}) {
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (front && back) onSubmit(front, back);
      }}
    >
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-xs transition hover:border-[#FACC15] hover:bg-[#FFFBEB]/40">
        <span className="min-w-0">
          <span className="block font-semibold text-[#0F172A]">Front Side</span>
          <span className="mt-0.5 block truncate text-slate-500">
            {front ? front.name : "Select image or PDF"}
          </span>
        </span>
        {front ? (
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
        ) : (
          <Upload className="size-4 shrink-0 text-slate-400" />
        )}
        <input
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => setFront(e.target.files?.[0] ?? null)}
        />
      </label>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-xs transition hover:border-[#FACC15] hover:bg-[#FFFBEB]/40">
        <span className="min-w-0">
          <span className="block font-semibold text-[#0F172A]">Back Side</span>
          <span className="mt-0.5 block truncate text-slate-500">
            {back ? back.name : "Select image or PDF"}
          </span>
        </span>
        {back ? (
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
        ) : (
          <Upload className="size-4 shrink-0 text-slate-400" />
        )}
        <input
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => setBack(e.target.files?.[0] ?? null)}
        />
      </label>

      <Button
        type="submit"
        className="h-10 rounded-full bg-[#FACC15] px-5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
        disabled={busy || !front || !back}
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : null}
        Submit POD
        <ArrowRight className="size-3.5" />
      </Button>
    </form>
  );
}
