"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import BiddingAuctionCurationSection from "./bidding-auction-curation-section";

type AdminBidRow = {
  id: string;
  bidAmount: number;
  vendorName: string;
  createdAt: string;
  vendorCompanyId: string;
  tradeName: string | null;
  legalName: string;
  contactPhone: string | null;
  contactEmail: string | null;
  city: string | null;
  state: string | null;
  rank: number;
};

type AuctionEventRow = {
  eventId: string;
  id: string;
  bidAmount: number;
  vendorName: string;
  vendorCompanyId: string;
  occurredAt: string;
  createdAt: string;
};

type AuctionDetail = {
  auctionId: string;
  auctionStatus: string;
  currentLowestPrice: number | null;
  bidCount: number;
  eventCount: number;
  requirementStatus: string | null;
  requirementTitle: string | null;
  routeSummary: string | null;
  bids: AdminBidRow[];
  recentEvents: AuctionEventRow[];
};

function moneyInr(value: number | string | null | undefined) {
  if (value == null || value === "") return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

function when(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.valueOf())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(parsed);
}

function BidPriceChart({ events }: { events: AuctionEventRow[] }) {
  const sorted = useMemo(
    () => [...events].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt)),
    [events],
  );

  if (sorted.length === 0) {
    return (
      <p style={{ fontSize: "0.875rem", opacity: 0.7 }}>No bid events to chart yet.</p>
    );
  }

  const width = 640;
  const height = 200;
  const pad = { top: 16, right: 16, bottom: 28, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const amounts = sorted.map((b) => b.bidAmount);
  const minY = Math.min(...amounts);
  const maxY = Math.max(...amounts);
  const spanY = maxY - minY || 1;

  const points = sorted.map((bid, index) => {
    const x =
      pad.left +
      (sorted.length === 1 ? innerW / 2 : (index / (sorted.length - 1)) * innerW);
    const y = pad.top + innerH - ((bid.bidAmount - minY) / spanY) * innerH;
    return { x, y, bid };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: "100%", maxWidth: "48rem", borderRadius: "0.375rem", border: "1px solid var(--tms-border, #333)" }}
      role="img"
      aria-label="Bid price over time"
    >
      <line
        x1={pad.left}
        y1={pad.top + innerH}
        x2={pad.left + innerW}
        y2={pad.top + innerH}
        stroke="currentColor"
        strokeOpacity={0.2}
      />
      <text x={8} y={pad.top + 12} fill="currentColor" fontSize={10} opacity={0.6}>
        {moneyInr(maxY)}
      </text>
      <text x={8} y={pad.top + innerH} fill="currentColor" fontSize={10} opacity={0.6}>
        {moneyInr(minY)}
      </text>
      <polyline
        fill="none"
        stroke="var(--brand, #6366f1)"
        strokeWidth={2}
        points={polyline}
      />
      {points.map((point) => (
        <circle
          key={point.bid.eventId}
          cx={point.x}
          cy={point.y}
          r={4}
          fill="var(--brand, #6366f1)"
        />
      ))}
    </svg>
  );
}

type Props = {
  auctionId: string;
};

export default function BiddingAuctionDetailSection({ auctionId }: Props) {
  const [detail, setDetail] = useState<AuctionDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);

  const loadDetail = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(
        `/api/bidding-admin/auctions/${encodeURIComponent(auctionId)}/bids`,
        { cache: "no-store" },
      );
      const payload = (await response.json()) as AuctionDetail & { error?: string };
      if (response.status === 401) {
        throw new Error("Sign in with employee Webmail on this browser.");
      }
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load auction");
      }
      setDetail(payload);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Load failed");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [auctionId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!detail || detail.auctionStatus !== "LIVE") return;
    const interval = window.setInterval(() => void loadDetail(), 8_000);
    return () => window.clearInterval(interval);
  }, [detail, loadDetail]);

  async function closeAuction() {
    setActionBusy(true);
    setError("");
    try {
      const response = await fetch(
        `/api/bidding-admin/auctions/${encodeURIComponent(auctionId)}/close`,
        { method: "POST" },
      );
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not close auction");
      }
      await loadDetail();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Close failed");
    } finally {
      setActionBusy(false);
    }
  }

  const disabled = loading || actionBusy;
  const eventsLoaded = detail?.recentEvents.length ?? 0;
  const eventTotal = detail?.eventCount ?? 0;

  return (
    <div className="tms-view">
      <header className="tms-page-intro">
        <div>
          <span>LIVE AUCTION</span>
          <h2>
            {detail?.routeSummary ?? "Auction"}{" "}
            {detail?.requirementTitle ? `· ${detail.requirementTitle}` : ""}
          </h2>
          <p>
            <Link href="/tms">TMS Admin</Link>
            {" · "}
            <Link href="/tms">Live auction desk</Link>
          </p>
        </div>
        <div className="tms-page-actions">
          <button type="button" disabled={disabled} onClick={() => void loadDetail()}>
            Refresh
          </button>
          {detail?.auctionStatus === "LIVE" ? (
            <button
              type="button"
              className="tms-primary"
              disabled={disabled}
              onClick={() => void closeAuction()}
            >
              Close auction
            </button>
          ) : null}
        </div>
      </header>

      {error ? <p className="tms-error-banner">{error}</p> : null}

      {loading && !detail ? <p>Loading auction…</p> : null}

      {detail ? (
        <>
          <section className="tms-finance-summary" style={{ marginBottom: "1rem" }}>
            <article>
              <span>Lowest bid</span>
              <strong>{moneyInr(detail.currentLowestPrice)}</strong>
              <small>{detail.auctionStatus}</small>
            </article>
            <article>
              <span>Standing bids</span>
              <strong>{detail.bidCount}</strong>
              <small>One row per vendor</small>
            </article>
            <article>
              <span>Bid events</span>
              <strong>{eventTotal}</strong>
              <small>
                Showing {eventsLoaded}
                {eventsLoaded < eventTotal ? ` of ${eventTotal}` : ""} on chart &amp; tape
              </small>
            </article>
            <article>
              <span>Requirement</span>
              <strong>{detail.requirementStatus ?? "—"}</strong>
            </article>
          </section>

          <article className="tms-panel">
            <header>
              <div>
                <span>BID ACTIVITY</span>
                <h3>Price chart (all loaded events)</h3>
              </div>
            </header>
            <BidPriceChart events={detail.recentEvents} />
          </article>

          <article className="tms-panel" style={{ marginTop: "1rem" }}>
            <header>
              <div>
                <span>EVENT TAPE</span>
                <h3>Every bid event (newest first)</h3>
              </div>
            </header>
            <div className="tms-table-wrap">
              <table className="tms-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Vendor</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.recentEvents.length === 0 ? (
                    <tr>
                      <td colSpan={3}>No events yet.</td>
                    </tr>
                  ) : (
                    detail.recentEvents.map((event) => (
                      <tr key={event.eventId}>
                        <td>{when(event.occurredAt)}</td>
                        <td>{event.vendorName}</td>
                        <td><strong>{moneyInr(event.bidAmount)}</strong></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <article className="tms-panel" style={{ marginTop: "1rem" }}>
            <header>
              <div>
                <span>STANDING BIDS</span>
                <h3>Ranked by lowest active bid</h3>
              </div>
            </header>
            <div className="tms-table-wrap">
              <table className="tms-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Vendor</th>
                    <th>Location</th>
                    <th>Contact</th>
                    <th>Bid</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.bids.map((bid) => (
                    <tr key={bid.id}>
                      <td>{bid.rank}</td>
                      <td>
                        <strong>{bid.vendorName}</strong>
                        <small>{bid.legalName}</small>
                      </td>
                      <td>
                        {[bid.city, bid.state].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td>{bid.contactPhone || bid.contactEmail || "—"}</td>
                      <td><strong>{moneyInr(bid.bidAmount)}</strong></td>
                      <td>{when(bid.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <BiddingAuctionCurationSection
            auctionId={auctionId}
            requirementStatus={detail.requirementStatus}
            disabled={disabled}
            onCurated={() => void loadDetail()}
          />
        </>
      ) : null}
    </div>
  );
}
