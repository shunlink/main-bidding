"use client";

import { Wallet } from "lucide-react";
import { useEffect, useState } from "react";

import { formatDate, formatInr } from "@/lib/format";
import { withBasePath } from "@/lib/env";

type PaymentRow = {
  id: string;
  paymentType: string;
  amountInr: number;
  paidAt: string;
  paymentMode: string | null;
  referenceNo: string | null;
  invoiceNumber: string | null;
  tripLrNumber: string | null;
  indentNumber: string | null;
  notes: string | null;
};

export function ClientPaymentsPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(
        withBasePath(`/api/client/companies/${encodeURIComponent(companyId)}/tms/payments`),
        { credentials: "same-origin" },
      );
      const body = (await response.json()) as {
        items?: PaymentRow[];
        error?: { message?: string };
      };
      setLoading(false);
      if (!response.ok) {
        setError(body.error?.message ?? "Could not load payments");
        return;
      }
      setItems(body.items ?? []);
    })();
  }, [companyId]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Wallet className="size-5 text-brand" /> Payments
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Receipts and allocations recorded in TMS against your account.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {loading
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="h-14 animate-pulse bg-muted/30" />
            ))
          : items.map((p) => (
              <li key={p.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono font-semibold tabular-nums">
                      {formatInr(String(p.amountInr))}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.paymentType.replace(/_/g, " ")} · {formatDate(p.paidAt)}
                      {p.paymentMode ? ` · ${p.paymentMode}` : ""}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    {p.invoiceNumber ? <p>Invoice {p.invoiceNumber}</p> : null}
                    {p.tripLrNumber ? <p>LR {p.tripLrNumber}</p> : null}
                    {p.referenceNo ? <p>Ref {p.referenceNo}</p> : null}
                  </div>
                </div>
                {p.notes ? <p className="mt-2 text-xs text-muted-foreground">{p.notes}</p> : null}
              </li>
            ))}
        {!loading && items.length === 0 ? (
          <li className="px-5 py-12 text-center text-sm text-muted-foreground">
            No payment transactions yet.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
