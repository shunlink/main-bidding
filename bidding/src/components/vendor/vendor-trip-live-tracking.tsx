"use client";

import { Loader2, MapPin, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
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

  const trackingUrl = withBasePath(
    `/api/vendor/trips/${encodeURIComponent(tripId)}/tracking?companyId=${encodeURIComponent(companyId)}`,
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch(trackingUrl, { credentials: "same-origin" });
      if (!res.ok) return;
      const body = (await res.json()) as { pings?: Ping[] };
      const pings = body.pings ?? [];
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
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">Live tracking</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Driver location from TMS (refreshes while in transit).
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
          {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          Refresh
        </Button>
      </div>

      {latest ? (
        <>
          <div className="overflow-hidden rounded-xl border border-border">
            <iframe
              title="Driver location"
              src={mapEmbedUrl(latest.lat, latest.lng)}
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-brand" />
            <span>
              {latest.lat.toFixed(5)}, {latest.lng.toFixed(5)}
              {pingTime ? ` · ${timeAgo(pingTime)}` : null}
              {latest.note ? ` · ${latest.note}` : null}
            </span>
          </p>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          No location ping yet. Tracking appears once the trip is dispatched and the driver shares GPS.
        </p>
      )}
    </section>
  );
}
