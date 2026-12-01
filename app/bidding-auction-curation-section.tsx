"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type CurationCandidate = {
  vendorCompanyId: string;
  vendorName: string;
  legalName: string;
  tradeName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  city: string | null;
  state: string | null;
  vendorPrice: number;
  rank: number;
  suggested: boolean;
};

type ShortlistRow = {
  vendorCompanyId: string;
  vendorName: string;
  vendorPrice: number;
  clientPrice: string;
};

function moneyInr(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

type Props = {
  auctionId: string;
  requirementStatus: string | null;
  disabled?: boolean;
  onCurated?: () => void;
};

export default function BiddingAuctionCurationSection({
  auctionId,
  requirementStatus,
  disabled = false,
  onCurated,
}: Props) {
  const [candidates, setCandidates] = useState<CurationCandidate[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"lowest_bid" | "latest_bid" | "name_asc">(
    "lowest_bid",
  );
  const [shortlist, setShortlist] = useState<ShortlistRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [houseVendorCompanyId, setHouseVendorCompanyId] = useState<string | null>(
    null,
  );

  const showCuration =
    requirementStatus === "AUCTION_CLOSED" || requirementStatus === "CURATED";
  const curated = requirementStatus === "CURATED";

  const selectedIds = useMemo(
    () => new Set(shortlist.map((row) => row.vendorCompanyId)),
    [shortlist],
  );

  const suggestions = useMemo(
    () =>
      candidates
        .filter((row) => row.suggested)
        .sort((a, b) => a.vendorPrice - b.vendorPrice)
        .slice(0, 5),
    [candidates],
  );

  const loadCandidates = useCallback(async () => {
    if (!showCuration || curated) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ sort });
      if (search.trim()) params.set("q", search.trim());
      const response = await fetch(
        `/api/bidding-admin/auctions/${encodeURIComponent(auctionId)}/curation-candidates?${params}`,
        { cache: "no-store" },
      );
      const payload = (await response.json()) as {
        candidates?: CurationCandidate[];
        houseVendorCompanyId?: string | null;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load vendors");
      }
      const houseId =
        typeof payload.houseVendorCompanyId === "string" &&
        payload.houseVendorCompanyId.trim()
          ? payload.houseVendorCompanyId.trim()
          : null;
      setHouseVendorCompanyId(houseId);
      const rows = (payload.candidates ?? []).filter(
        (row) => !houseId || row.vendorCompanyId !== houseId,
      );
      setCandidates(rows);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, [auctionId, search, sort, showCuration, curated]);

  useEffect(() => {
    void loadCandidates();
  }, [loadCandidates]);

  function addToShortlist(candidate: CurationCandidate) {
    if (
      houseVendorCompanyId &&
      candidate.vendorCompanyId === houseVendorCompanyId
    ) {
      setError(
        "This is a dummy vendor and cannot be added to client quotes.",
      );
      return;
    }
    if (selectedIds.has(candidate.vendorCompanyId)) return;
    if (shortlist.length >= 5) {
      setError("Shortlist is limited to 5 vendors.");
      return;
    }
    setShortlist((previous) => [
      ...previous,
      {
        vendorCompanyId: candidate.vendorCompanyId,
        vendorName: candidate.vendorName,
        vendorPrice: candidate.vendorPrice,
        clientPrice: "",
      },
    ]);
    setError("");
  }

  function removeFromShortlist(vendorCompanyId: string) {
    setShortlist((previous) =>
      previous.filter((row) => row.vendorCompanyId !== vendorCompanyId),
    );
  }

  async function submitCuration() {
    if (shortlist.length === 0) {
      setError("Add at least one vendor to the shortlist.");
      return;
    }
    const quotes = [];
    for (const row of shortlist) {
      const clientPrice = Number(row.clientPrice);
      if (!Number.isFinite(clientPrice) || clientPrice <= 0) {
        setError(`Enter a valid client price for ${row.vendorName}.`);
        return;
      }
      quotes.push({
        vendorCompanyId: row.vendorCompanyId,
        vendorPrice: row.vendorPrice,
        clientPrice,
      });
    }
    setSubmitBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `/api/bidding-admin/auctions/${encodeURIComponent(auctionId)}/curate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(quotes),
        },
      );
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Curation failed");
      }
      setMessage("Quotes curated successfully. The client can now review offers.");
      onCurated?.();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Submit failed");
    } finally {
      setSubmitBusy(false);
    }
  }

  if (!showCuration) {
    return null;
  }

  if (curated) {
    return (
      <article className="tms-panel" style={{ marginTop: "1.25rem" }}>
        <header>
          <div>
            <span>CURATION</span>
            <h3>Quotes already curated</h3>
          </div>
        </header>
        <p style={{ opacity: 0.75 }}>This auction has been curated. No further action is required here.</p>
      </article>
    );
  }

  const busy = disabled || loading || submitBusy;

  return (
    <article className="tms-panel" style={{ marginTop: "1.25rem" }}>
      <header>
        <div>
          <span>POST-CLOSE CURATION</span>
          <h3>Build client shortlist (max 5)</h3>
        </div>
      </header>

      {error ? <p className="tms-error-banner">{error}</p> : null}
      {message ? (
        <p style={{ color: "var(--tms-success, #16845b)", marginBottom: "0.75rem" }}>{message}</p>
      ) : null}

      {suggestions.length > 0 ? (
        <section style={{ marginBottom: "1rem" }}>
          <h4 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>
            Suggested bidders
          </h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))",
              gap: "0.75rem",
            }}
          >
            {suggestions.map((row) => (
              <article
                key={row.vendorCompanyId}
                style={{
                  border: "1px solid var(--tms-line, #dce5eb)",
                  borderRadius: "0.5rem",
                  padding: "0.75rem",
                }}
              >
                <strong>{row.vendorName}</strong>
                <small>
                  {[row.city, row.state].filter(Boolean).join(", ") || "—"}
                </small>
                <p>{moneyInr(row.vendorPrice)}</p>
                <button
                  type="button"
                  disabled={busy || selectedIds.has(row.vendorCompanyId)}
                  onClick={() => addToShortlist(row)}
                >
                  {selectedIds.has(row.vendorCompanyId) ? "Added" : "Accept"}
                </button>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          marginBottom: "0.75rem",
          alignItems: "center",
        }}
      >
        <input
          type="search"
          placeholder="Search vendor, city, phone…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={busy}
        />
        <select
          value={sort}
          onChange={(event) =>
            setSort(event.target.value as "lowest_bid" | "latest_bid" | "name_asc")
          }
          disabled={busy}
        >
          <option value="lowest_bid">Lowest bid</option>
          <option value="latest_bid">Latest bid</option>
          <option value="name_asc">Name A–Z</option>
        </select>
        <button type="button" disabled={busy} onClick={() => void loadCandidates()}>
          Search
        </button>
      </div>

      <div className="tms-table-wrap">
        <table className="tms-table">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Location</th>
              <th>Contact</th>
              <th>Last bid</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {candidates.length === 0 ? (
              <tr>
                <td colSpan={5}>{loading ? "Loading…" : "No bidders match."}</td>
              </tr>
            ) : (
              candidates.map((row) => (
                <tr
                  key={row.vendorCompanyId}
                  className={selectedIds.has(row.vendorCompanyId) ? "tms-row-muted" : ""}
                >
                  <td>
                    <strong>{row.vendorName}</strong>
                    <small>{row.legalName}</small>
                  </td>
                  <td>{[row.city, row.state].filter(Boolean).join(", ") || "—"}</td>
                  <td>{row.contactPhone || row.contactEmail || "—"}</td>
                  <td><strong>{moneyInr(row.vendorPrice)}</strong></td>
                  <td>
                    <button
                      type="button"
                      disabled={busy || selectedIds.has(row.vendorCompanyId) || shortlist.length >= 5}
                      onClick={() => addToShortlist(row)}
                    >
                      Add
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {shortlist.length > 0 ? (
        <section style={{ marginTop: "1rem" }}>
          <h4 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>
            Shortlist
          </h4>
          <div className="tms-table-wrap">
            <table className="tms-table">
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Vendor price</th>
                  <th>Client price (₹)</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shortlist.map((row) => (
                  <tr key={row.vendorCompanyId}>
                    <td>{row.vendorName}</td>
                    <td>{moneyInr(row.vendorPrice)}</td>
                    <td>
                      <input
                        type="number"
                        inputMode="decimal"
                        placeholder="Sell rate"
                        value={row.clientPrice}
                        disabled={busy || Boolean(message)}
                        onChange={(event) =>
                          setShortlist((previous) =>
                            previous.map((item) =>
                              item.vendorCompanyId === row.vendorCompanyId
                                ? { ...item, clientPrice: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={busy || Boolean(message)}
                        onClick={() => removeFromShortlist(row.vendorCompanyId)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="tms-primary"
            style={{ marginTop: "0.75rem" }}
            disabled={busy || Boolean(message)}
            onClick={() => void submitCuration()}
          >
            Submit curation
          </button>
        </section>
      ) : null}
    </article>
  );
}
