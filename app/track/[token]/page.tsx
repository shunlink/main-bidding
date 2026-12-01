import Image from "next/image";
import Link from "next/link";
import { ensureBindings } from "../../../db/ensure-bindings";
import { getPublicTracking } from "../../../db/tms-advanced";
import "./tracking.css";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function PublicTrackingPage({ params }: { params: Promise<{ token: string }> }) {
  await ensureBindings();
  const resolved = await params;
  const data = await getPublicTracking(resolved.token);
  if (!data?.trip) return <main className="public-track invalid"><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={190} height={62} priority /><h1>Tracking link unavailable</h1><p>This private tracking link has expired or was withdrawn.</p><Link href="/">Return to SHUN LINK</Link></main>;
  const trip = data.trip as Record<string, string | number | null>;
  const ping = data.ping as Record<string, string | number | null> | null;
  return <main className="public-track"><header><Image src="/shun-link-logo.webp" alt="SHUN LINK" width={190} height={62} priority /><span>SECURE LIVE TRIP VIEW</span></header><section className="track-hero"><div><span>{trip.trip_number}</span><h1>{trip.origin} <b>→</b> {trip.destination}</h1><p>{trip.client_name} · Vehicle {trip.registration_number}</p></div><strong>{trip.tracking_status}</strong></section><section className="track-progress"><article><span>Current location</span><strong>{ping?.location_text || trip.last_location || "Awaiting update"}</strong><small>{ping ? `Updated ${new Date(String(ping.event_at)).toLocaleString("en-IN")}` : "Driver tracking pending"}</small></article><article><span>Current speed</span><strong>{ping ? `${ping.speed_kph} km/h` : "—"}</strong><small>Visibility source protected</small></article><article><span>Estimated arrival</span><strong>{trip.eta ? new Date(String(trip.eta)).toLocaleString("en-IN") : "Calculating"}</strong><small>ETA updates with vehicle movement</small></article><article><span>Trip status</span><strong>{trip.status}</strong><small>POD: {trip.pod_status}</small></article></section><section className="track-route"><i>O</i><div><strong>{trip.origin}</strong><span><b /></span><strong>{trip.destination}</strong></div><i>D</i></section><footer><p>For safety, exact driver and commercial details are never exposed.</p><Link href="/">shunlink.in</Link></footer></main>;
}
