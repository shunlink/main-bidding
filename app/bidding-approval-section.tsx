"use client";

import { FormEvent, useEffect, useState } from "react";

type ApplicationRow = {
  id: string;
  kind: string;
  status: string;
  submittedAt: string | null;
  company: {
    id: string;
    legalName: string;
    pan: string | null;
    gstin: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
  };
};

type Props = {
  busy: boolean;
};

export default function BiddingApprovalSection({ busy }: Props) {
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refreshList() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bidding-admin", { cache: "no-store" });
      const payload = (await response.json()) as {
        applications?: ApplicationRow[];
        error?: string;
      };
      if (response.status === 401) {
        throw new Error(
          "Sign in with employee Webmail on this browser to review bidding applications.",
        );
      }
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load bidding applications");
      }
      setApplications(payload.applications ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshList();
  }, []);

  async function openDetail(id: string) {
    setSelectedId(id);
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/bidding-admin?id=${encodeURIComponent(id)}`,
      );
      const payload = (await response.json()) as {
        application?: Record<string, unknown>;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load application");
      }
      setDetail(payload.application ?? null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }

  async function decide(
    event: FormEvent<HTMLFormElement>,
    decision: "APPROVED" | "REJECTED" | "ADDITIONAL_INFO_REQUESTED",
  ) {
    event.preventDefault();
    if (!selectedId || !detail) {
      return;
    }
    const form = new FormData(event.currentTarget);
    const reason = String(form.get("reason") ?? "");
    const expectedStatus = String(detail.status ?? "");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bidding-admin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: selectedId,
          decision,
          reason,
          expectedStatus,
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Decision failed");
      }
      await refreshList();
      setDetail(null);
      setSelectedId(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Decision failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="tms-panel">
      <header>
        <div>
          <span>BIDDING APPROVAL</span>
          <h3>Independent marketplace onboarding</h3>
        </div>
      </header>
      <p className="tms-field-note">
        Reviews bidding platform registrations only. Does not change TMS vendor
        masters or grant TMS login.
      </p>
      {error ? <p className="tms-field-note">{error}</p> : null}
      <table className="tms-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Kind</th>
            <th>Status</th>
            <th>Submitted</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {applications.map((row) => (
            <tr key={row.id}>
              <td>
                <strong>{row.company.legalName}</strong>
                <small>{row.company.contactEmail}</small>
              </td>
              <td>{row.kind}</td>
              <td>{row.status}</td>
              <td>{row.submittedAt ? new Date(row.submittedAt).toLocaleString() : "-"}</td>
              <td>
                <button
                  type="button"
                  disabled={busy || loading}
                  onClick={() => void openDetail(row.id)}
                >
                  Review
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!applications.length && !loading ? (
        <p>No pending bidding applications (or bidding service unreachable).</p>
      ) : null}
      {detail ? (
        <div className="tms-side-form">
          <h3>Application {selectedId}</h3>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
            {JSON.stringify(detail.snapshot ?? detail, null, 2)}
          </pre>
          <form onSubmit={(event) => void decide(event, "APPROVED")}>
            <button type="submit" disabled={busy || loading}>
              Approve
            </button>
          </form>
          <form onSubmit={(event) => void decide(event, "REJECTED")}>
            <label>
              Rejection reason
              <textarea name="reason" required />
            </label>
            <button type="submit" disabled={busy || loading}>
              Reject
            </button>
          </form>
          <form
            onSubmit={(event) =>
              void decide(event, "ADDITIONAL_INFO_REQUESTED")
            }
          >
            <label>
              Information requested
              <textarea name="reason" required />
            </label>
            <button type="submit" disabled={busy || loading}>
              Request info
            </button>
          </form>
        </div>
      ) : null}
    </article>
  );
}
