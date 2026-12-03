"use client";

import { Loader2, MapPin, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { AttentionAlert } from "@/components/motion/focus-attention";
import { Button } from "@/components/ui/button";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { withBasePath } from "@/lib/env";

type Ping = {
  id: string;
  lat: number;
  lng: number;
  note?: string | null;
  source?: string;
  accuracyMeters?: number | null;
  recordedAt?: string;
  createdAt?: string;
};

const LIVE_STATUSES = new Set(["DISPATCHED", "IN_TRANSIT"]);
const POLL_MS = 60_000;

function mapEmbedUrl(lat: number, lng: number) {
  const pad = 0.02;
  const bbox = `${lng - pad},${lat - pad},${lng + pad},${lat + pad}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

type Props = {
  tripId: string;
  companyId: string;
  rawTripStatus: string;
  initialPing?: Ping | null;
};

export function VendorTripLiveTracking({
  tripId,
  companyId,
  rawTripStatus,
  initialPing,
}: Props) {
  const [latest, setLatest] = useState<Ping | null>(initialPing ?? null);
  const [refreshing, setRefreshing] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  const trackingUrl = withBasePath(
    `/api/vendor/trips/${encodeURIComponent(tripId)}/tracking?companyId=${encodeURIComponent(companyId)}`,
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch(trackingUrl, { credentials: "same-origin" });
      const body = await parseJsonBody<{ pings?: Ping[] }>(res);
      if (!res.ok) {
        setTrackingError(messageFromApiBody(body, "Live tracking is unavailable.", res.status));
        return;
      }
      setTrackingError(null);
      const pings = body?.pings ?? [];
      if (pings.length > 0) {
        setLatest(pings[0]);
      }
    } finally {
      setRefreshing(false);
    }
  }, [trackingUrl]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!LIVE_STATUSES.has(rawTripStatus)) return;
    const id = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(id);
  }, [rawTripStatus, refresh]);

  const pingTime = latest?.recordedAt ?? latest?.createdAt;

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.25)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
            <MapPin className="size-4.5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#0F172A]">Live Tracking</h3>
              {LIVE_STATUSES.has(rawTripStatus) ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Live GPS
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Driver location from TMS (refreshes while in transit).
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 rounded-full border-slate-200/90 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50"
          onClick={() => void refresh()}
          disabled={refreshing}
        >
          {refreshing ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
          Refresh
        </Button>
      </div>

      {trackingError ? <AttentionAlert tone="warning">{trackingError}</AttentionAlert> : null}

      {latest ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-inner">
            <iframe
              title="Driver location"
              src={mapEmbedUrl(latest.lat, latest.lng)}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs font-medium text-slate-600">
            <MapPin className="size-4 shrink-0 text-[#CA8A04]" />
            <span className="tabular-nums text-[#0F172A]">
              {latest.lat.toFixed(5)}, {latest.lng.toFixed(5)}
            </span>
            {pingTime ? <span className="text-slate-500">· {timeAgo(pingTime)}</span> : null}
            {latest.note ? <span className="text-slate-500">· {latest.note}</span> : null}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-12 text-center">
          <span className="grid size-11 place-items-center rounded-full border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
            <MapPin className="size-5" />
          </span>
          <p className="text-sm font-semibold text-[#0F172A]">Waiting for GPS ping</p>
          <p className="max-w-sm text-xs text-slate-500">
            Tracking appears once the trip is dispatched and the driver shares live GPS location.
          </p>
        </div>
      )}
    </section>
  );
}
