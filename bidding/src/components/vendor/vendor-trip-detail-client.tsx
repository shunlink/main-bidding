"use client";

import {
  ArrowLeft,
  Building2,
  Camera,
  Loader2,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

import { VendorTripLiveTracking } from "@/components/vendor/vendor-trip-live-tracking";
import { Button } from "@/components/ui/button";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";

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
    if (!response.ok) return;
    const body = (await response.json()) as Record<string, unknown>;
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
      const body = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        setAdvanceMessage(body.error?.message ?? "Advance request failed");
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
      const body = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) {
        setPodMessage(body.error?.message ?? "POD upload failed");
        return;
      }
      setPodMessage("POD uploaded successfully.");
      void reload();
    } finally {
      setPodBusy(false);
    }
  }

  const title = detail.lrNumber ?? detail.indentNumber ?? "Trip";
  const route =
    detail.route ?? detail.routeSummary ?? "—";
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

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        href={linkPath(tripsListPath)}
        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Assigned trips
      </Link>

      <header className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{route}</p>
        <div className="mt-3">
          <StatusPill tone={toneForStatus(status)}>{humanizeStatus(status)}</StatusPill>
        </div>
      </header>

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
          label="Your freight"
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

      <VendorTripLiveTracking
        tripId={apiTripId}
        companyId={companyId}
        rawTripStatus={rawStatus}
        initialPing={detail.latestPing}
      />

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <Wallet className="size-4 text-brand" /> Request advance
        </h3>
        {activeAdvance && !canRequestAdvance ? (
          <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
            <p className="font-medium">
              {activeAdvance.requestNumber ?? "Advance"} · {humanizeStatus(activeAdvance.status)}
            </p>
            {activeAdvance.requestedAmount != null ? (
              <p className="mt-1 text-muted-foreground">
                Requested {formatInr(String(activeAdvance.requestedAmount))}
              </p>
            ) : null}
          </div>
        ) : null}
        {canRequestAdvance ? (
          <form className="space-y-3" onSubmit={(e) => void submitAdvance(e)}>
            <label className="block text-xs font-medium">
              Amount (INR)
              <input
                type="number"
                min={0}
                step="0.01"
                value={advanceAmount}
                onChange={(e) => setAdvanceAmount(e.target.value)}
                className="mt-1 block w-full max-w-xs rounded-md border border-input px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-medium">
              Remarks
              <textarea
                value={advanceRemarks}
                onChange={(e) => setAdvanceRemarks(e.target.value)}
                rows={2}
                className="mt-1 block w-full rounded-md border border-input px-3 py-2 text-sm"
              />
            </label>
            <Button type="submit" variant="brand" disabled={advanceBusy}>
              {advanceBusy ? <Loader2 className="animate-spin" /> : null}
              Submit advance request
            </Button>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            {advanceBlockedReason ??
              (activeAdvance
                ? "An advance request is already in progress for this trip."
                : "Advance is not available for this trip status yet.")}
          </p>
        )}
        {advanceMessage ? (
          <p className="text-sm text-muted-foreground">{advanceMessage}</p>
        ) : null}
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <Camera className="size-4 text-brand" /> Upload POD
        </h3>
        <p className="text-xs text-muted-foreground">
          {podAllowed
            ? "Front and back images are required."
            : podLockedMessage ?? "POD upload unlocks after delivery is confirmed in operations."}
        </p>
        {podAllowed ? (
          <>
            <PodUploadForm busy={podBusy} onSubmit={submitPod} />
            {podMessage ? <p className="text-sm text-muted-foreground">{podMessage}</p> : null}
          </>
        ) : null}
      </section>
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
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="rounded-lg bg-brand/10 p-2 text-brand">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
        <p className="mt-0.5 text-sm font-semibold">{value}</p>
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
      <label className="block text-xs font-medium">
        Front
        <input
          type="file"
          accept="image/*,application/pdf"
          className="mt-1 block w-full text-sm"
          onChange={(e) => setFront(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className="block text-xs font-medium">
        Back
        <input
          type="file"
          accept="image/*,application/pdf"
          className="mt-1 block w-full text-sm"
          onChange={(e) => setBack(e.target.files?.[0] ?? null)}
        />
      </label>
      <Button type="submit" variant="brand" disabled={busy || !front || !back}>
        {busy ? <Loader2 className="animate-spin" /> : null}
        Submit POD
      </Button>
    </form>
  );
}
