"use client";

import { ArrowLeft, Camera, Loader2, Route, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import {
  fetchVendorTmsPaymentsSummary,
  fetchVendorTmsTripDetail,
  fetchVendorTmsTrips,
  uploadVendorTmsPod,
} from "@/features/vendor/tms-api";
import type { VendorTmsTripListItem } from "@/features/vendor/tms-types";
import { formatInr } from "@/lib/format";
import { linkPath } from "@/lib/env";

type VendorTmsWorkspaceProps = {
  companyId: string;
  view: "trips" | "payments" | "trip-detail";
  tripId?: string;
};

export function VendorTmsWorkspace({ companyId, view, tripId }: VendorTmsWorkspaceProps) {
  if (view === "payments") {
    return <VendorPayments companyId={companyId} />;
  }
  if (view === "trip-detail" && tripId) {
    return <VendorTripDetail companyId={companyId} tripId={tripId} />;
  }
  return <VendorTripsList companyId={companyId} />;
}

function VendorTripsList({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<VendorTmsTripListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const result = await fetchVendorTmsTrips(companyId);
      setLoading(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError(null);
      setItems(result.data.items ?? []);
    })();
  }, [companyId]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-muted" />;
  }

  if (error) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Loads awarded to you in Bidding appear here once synced to TMS operations.
      </p>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No assigned trips yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const linkId = item.tripId ?? item.indentId;
            const href = linkPath(
              `/vendor/trips/${encodeURIComponent(linkId)}?companyId=${encodeURIComponent(companyId)}`,
            );
            const awaitingTrip = !item.tripId;
            return (
              <li key={`${item.indentId}-${item.tripId ?? "indent"}`}>
                <Link
                  href={href}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-brand/40"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold">
                      <Route className="size-4 text-brand" />
                      {item.route ?? item.indentNumber ?? "Assigned load"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.clientName ?? "Client"} · {item.indentNumber ?? item.indentId}
                      {awaitingTrip ? " · Trip syncing from TMS" : null}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.vendorRateInr != null ? (
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatInr(String(item.vendorRateInr))}
                      </span>
                    ) : null}
                    <StatusPill tone={toneForStatus(item.displayStatus ?? "PENDING")}>
                      {humanizeStatus(item.displayStatus ?? "PENDING")}
                    </StatusPill>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function VendorTripDetail({ companyId, tripId }: { companyId: string; tripId: string }) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [podBusy, setPodBusy] = useState(false);
  const [podMessage, setPodMessage] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const result = await fetchVendorTmsTripDetail(companyId, tripId);
    if (!result.ok) {
      setError(result.message);
      setDetail(null);
      return;
    }
    setError(null);
    setDetail(result.data);
  }, [companyId, tripId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function submitPod(front: File, back: File) {
    setPodBusy(true);
    setPodMessage(null);
    const form = new FormData();
    form.append("front", front);
    form.append("back", back);
    const result = await uploadVendorTmsPod(companyId, tripId, form);
    setPodBusy(false);
    if (!result.ok) {
      setPodMessage(result.message);
      return;
    }
    setPodMessage("POD uploaded successfully.");
    void reload();
  }

  if (error) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  if (!detail) {
    return <div className="h-48 animate-pulse rounded-2xl bg-muted" />;
  }

  const route =
    typeof detail.route === "string"
      ? detail.route
      : typeof detail.routeSummary === "string"
        ? detail.routeSummary
        : "Trip";
  const status =
    typeof detail.displayStatus === "string"
      ? detail.displayStatus
      : typeof detail.status === "string"
        ? detail.status
        : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href={linkPath(`/vendor/trips?companyId=${encodeURIComponent(companyId)}`)}
        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"
      >
        <ArrowLeft className="size-3.5" /> Assigned trips
      </Link>
      <header>
        <h2 className="text-2xl font-bold tracking-tight">{route}</h2>
        <div className="mt-2">
          <StatusPill tone={toneForStatus(status)}>{humanizeStatus(status)}</StatusPill>
        </div>
      </header>
      <pre className="max-h-64 overflow-auto rounded-2xl border border-border bg-muted/40 p-4 text-xs">
        {JSON.stringify(detail, null, 2)}
      </pre>
      <section className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h3 className="flex items-center gap-2 font-semibold">
          <Camera className="size-4 text-brand" /> Upload POD
        </h3>
        <p className="text-xs text-muted-foreground">Front and back images are required.</p>
        <PodUploadForm busy={podBusy} onSubmit={submitPod} />
        {podMessage ? <p className="text-sm text-muted-foreground">{podMessage}</p> : null}
      </section>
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

function VendorPayments({ companyId }: { companyId: string }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchVendorTmsPaymentsSummary>> | null>(
    null,
  );

  useEffect(() => {
    void fetchVendorTmsPaymentsSummary(companyId).then(setData);
  }, [companyId]);

  if (!data) {
    return <div className="h-32 animate-pulse rounded-2xl bg-muted" />;
  }

  if (!data.ok) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {data.message}
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Wallet className="size-4 text-brand" /> Payments summary
        </p>
        <dl className="mt-4 space-y-3">
          <div>
            <dt className="text-xs text-muted-foreground">Outstanding payable</dt>
            <dd className="font-mono text-2xl font-semibold tabular-nums">
              {formatInr(String(data.data.outstandingPayableInr))}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Paid (lifetime)</dt>
            <dd className="font-mono text-lg tabular-nums">
              {formatInr(String(data.data.paidLifetimeInr))}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
