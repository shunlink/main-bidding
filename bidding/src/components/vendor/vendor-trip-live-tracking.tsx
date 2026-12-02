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
    <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">Live tracking</h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Driver location from TMS (refreshes while in transit).
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
          {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          Refresh
        </Button>
      </div>

      {trackingError ? <AttentionAlert tone="warning">{trackingError}</AttentionAlert> : null}

      {latest ? (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <iframe
              title="Driver location"
              src={mapEmbedUrl(latest.lat, latest.lng)}
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="size-4 shrink-0 text-[#CA8A04]" />
            <span>
              {latest.lat.toFixed(5)}, {latest.lng.toFixed(5)}
              {pingTime ? ` · ${timeAgo(pingTime)}` : null}
              {latest.note ? ` · ${latest.note}` : null}
            </span>
          </p>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
          No location ping yet. Tracking appears once the trip is dispatched and the driver shares GPS.
        </p>
      )}
    </section>
  );
}
