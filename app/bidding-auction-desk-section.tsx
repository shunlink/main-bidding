"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type RequirementRow = {
  id: string;
  status: string;
  title: string;
  routeSummary: string;
  clientName: string;
  quantityDisplay: string;
  vehicleType: string;
  auction: {
    id: string;
    status: string;
    currentLowestPrice: string | null;
    version: number;
  } | null;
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

type Props = {
  busy: boolean;
};

export default function BiddingAuctionDeskSection({ busy }: Props) {
  const router = useRouter();
  const [requirements, setRequirements] = useState<RequirementRow[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"success" | "warning">("success");
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const refreshRequirements = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bidding-admin/requirements/active", {
        cache: "no-store",
      });
      const payload = (await response.json()) as {
        requirements?: RequirementRow[];
        error?: string;
      };
      if (response.status === 401) {
        throw new Error(
          "Sign in with employee Webmail on this browser to manage live auctions.",
        );
      }
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load active requirements");
      }
      setRequirements(payload.requirements ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshRequirements();
  }, [refreshRequirements]);

  async function startAuction(requirementId: string) {
    setActionBusy(true);
    setError("");
    setNotice("");
    setNoticeTone("success");
    try {
      const response = await fetch(
        `/api/bidding-admin/requirements/${encodeURIComponent(requirementId)}/auction`,
        { method: "POST" },
      );
      const payload = (await response.json()) as {
        auctionId?: string;
        openingBidPlaced?: boolean;
        openingBidNote?: string;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not start auction");
      }
      if (payload.openingBidPlaced === true) {
        setNoticeTone("success");
        setNotice(
          "Auction is live. An opening bid at 5% below client budget was placed from the house vendor account.",
        );
      } else if (payload.openingBidNote) {
        setNoticeTone("warning");
        setNotice(
          `Auction is live, but no automatic opening bid was placed. ${payload.openingBidNote}`,
        );
      }
      await refreshRequirements();
      if (payload.auctionId) {
        router.push(`/tms/bidding/auctions/${encodeURIComponent(payload.auctionId)}`);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Start failed");
    } finally {
      setActionBusy(false);
    }
  }

  const disabled = busy || actionBusy || loading;

  return (
    <article className="tms-panel" style={{ marginTop: "1.5rem" }}>
      <header>
        <div>
          <span>BIDDING MARKETPLACE</span>
          <h3>Live auction desk</h3>
        </div>
        <button type="button" disabled={disabled} onClick={() => void refreshRequirements()}>
          Refresh
        </button>
      </header>

      {error ? <p className="tms-error-banner">{error}</p> : null}
      {notice ? (
        <p
          style={{
            color:
              noticeTone === "success"
                ? "var(--tms-success, #16845b)"
                : "var(--tms-warning, #b56a1e)",
            marginBottom: "0.75rem",
          }}
        >
          {notice}
        </p>
      ) : null}

      <div className="tms-table-wrap">
        <table className="tms-table">
          <thead>
            <tr>
              <th>Load</th>
              <th>Client</th>
              <th>Status</th>
              <th>Lowest bid</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requirements.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  {loading ? "Loading…" : "No published or live auction loads."}
                </td>
              </tr>
            ) : (
              requirements.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.routeSummary}</strong>
                    <small>{row.title}</small>
                  </td>
                  <td>{row.clientName}</td>
                  <td>{row.status}</td>
                  <td>
                    {row.auction?.currentLowestPrice
                      ? moneyInr(row.auction.currentLowestPrice)
                      : "—"}
                  </td>
                  <td className="tms-row-actions">
                    {row.status === "PUBLISHED" && !row.auction ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => void startAuction(row.id)}
                      >
                        Start auction
                      </button>
                    ) : null}
                    {row.auction ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          router.push(
                            `/tms/bidding/auctions/${encodeURIComponent(row.auction!.id)}`,
                          )
                        }
                      >
                        Open
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </article>
  );
}
