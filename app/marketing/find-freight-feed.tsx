"use client";

import Pusher from "pusher-js";
import { useCallback, useEffect, useState } from "react";

import {
  LIVE_VEHICLES_CHANNEL,
  LIVE_VEHICLES_EVENTS,
} from "./live-vehicles-constants";
import "./find-freight.css";

const FEED_LIMIT = 20;
const PUBLIC_API = "/bidding/api/public/empty-vehicles";

export type PublicEmptyVehicle = {
  id: string;
  currentLocation: string;
  preferredDestination: string | null;
  vehicleType: string;
  availableDate: string;
  createdAt: string;
  vendorDisplayName: string;
  vendorCity: string | null;
  vendorState: string | null;
};

function formatVehicleType(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

function formatAvailability(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function useRelativeTime(iso: string): string {
  const [label, setLabel] = useState("");

  useEffect(() => {
    const format = () => {
      const seconds = Math.round((Date.parse(iso) - Date.now()) / 1000);
      const abs = Math.abs(seconds);
      const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
      if (abs < 60) return rtf.format(seconds, "second");
      const minutes = Math.round(seconds / 60);
      if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
      const hours = Math.round(minutes / 60);
      if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
      const days = Math.round(hours / 24);
      return rtf.format(days, "day");
    };

    setLabel(format());
    const timer = window.setInterval(() => setLabel(format()), 30_000);
    return () => window.clearInterval(timer);
  }, [iso]);

  return label;
}

function VehicleCard({ vehicle }: { vehicle: PublicEmptyVehicle }) {
  const posted = useRelativeTime(vehicle.createdAt);
  const vendorPlace = [vehicle.vendorCity, vehicle.vendorState].filter(Boolean).join(", ");

  function bookVehicle() {
    const route = vehicle.preferredDestination
      ? `${vehicle.currentLocation} → ${vehicle.preferredDestination}`
      : vehicle.currentLocation;
    const message = [
      "I would like to book an available truck from the live feed.",
      `Route: ${route}`,
      `Vehicle: ${formatVehicleType(vehicle.vehicleType)}`,
      `Available from: ${formatAvailability(vehicle.availableDate)}`,
      `Carrier: ${vehicle.vendorDisplayName}${vendorPlace ? ` (${vendorPlace})` : ""}`,
      `Posting reference: ${vehicle.id}`,
    ].join("\n");

    window.dispatchEvent(
      new CustomEvent("sl:open-enquiry", {
        detail: { service: "General enquiry", message },
      }),
    );
  }

  return (
    <article className="sl-find-freight-card">
      <div>
        <p className="sl-find-freight-route">
          {vehicle.currentLocation}
          {vehicle.preferredDestination ? (
            <>
              {" "}
              <span aria-hidden="true">→</span> {vehicle.preferredDestination}
            </>
          ) : null}
        </p>
        <div className="sl-find-freight-meta">
          <span>{formatVehicleType(vehicle.vehicleType)}</span>
          <span>Available {formatAvailability(vehicle.availableDate)}</span>
          <span>{vehicle.vendorDisplayName}</span>
          {vendorPlace ? <span>{vendorPlace}</span> : null}
        </div>
        <p className="sl-find-freight-time">Posted {posted}</p>
      </div>
      <button type="button" className="sl-button sl-button-yellow" onClick={bookVehicle}>
        Book
      </button>
    </article>
  );
}

function mergeFeed(
  current: PublicEmptyVehicle[],
  incoming: PublicEmptyVehicle,
): PublicEmptyVehicle[] {
  const withoutDup = current.filter((item) => item.id !== incoming.id);
  return [incoming, ...withoutDup].slice(0, FEED_LIMIT);
}

export function FindFreightFeed() {
  const [vehicles, setVehicles] = useState<PublicEmptyVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadFeed = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const response = await fetch(PUBLIC_API, { cache: "no-store" });
      const payload = (await response.json()) as {
        items?: PublicEmptyVehicle[];
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(payload.error?.message ?? "Could not load live vehicles");
      }
      setVehicles(payload.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load live vehicles");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe(LIVE_VEHICLES_CHANNEL);

    const onNewVehicle = (payload: PublicEmptyVehicle) => {
      if (!payload?.id) return;
      setVehicles((current) => mergeFeed(current, payload));
    };

    channel.bind(LIVE_VEHICLES_EVENTS.NEW_VEHICLE, onNewVehicle);

    return () => {
      channel.unbind(LIVE_VEHICLES_EVENTS.NEW_VEHICLE, onNewVehicle);
      pusher.unsubscribe(LIVE_VEHICLES_CHANNEL);
      pusher.disconnect();
    };
  }, []);

  return (
    <section className="sl-section sl-find-freight-section">
      <div className="sl-container">
        <div className="sl-find-freight-toolbar">
          <span className="sl-find-freight-live">Live empty vehicles</span>
          <button
            type="button"
            className="sl-button sl-button-black"
            onClick={() => void loadFeed(true)}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing…" : "Refresh feed"}
          </button>
        </div>

        {error ? (
          <p className="sl-form-error" role="alert">{error}</p>
        ) : null}

        {loading ? (
          <div className="sl-find-freight-empty">Loading available trucks…</div>
        ) : vehicles.length === 0 ? (
          <div className="sl-find-freight-empty">
            No empty vehicles on the feed right now. Check back shortly or refresh.
          </div>
        ) : (
          <div className="sl-find-freight-list">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
