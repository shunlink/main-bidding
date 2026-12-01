"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";

import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";

type InvoiceRow = {
  id: string;
  invoiceNumber: string;
  tripCount: number;
  totalAmountInr: number;
  paidAmountInr: number;
  outstandingInr: number;
  issueDate: string | null;
  dueDate: string | null;
  status: string;
};

export function ClientInvoicesPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(
        withBasePath(`/api/client/companies/${encodeURIComponent(companyId)}/tms/invoices`),
        { credentials: "same-origin" },
      );
      const body = (await response.json()) as {
        items?: InvoiceRow[];
        error?: { message?: string };
      };
      setLoading(false);
      if (!response.ok) {
        setError(body.error?.message ?? "Could not load invoices");
        return;
      }
      setItems(body.items ?? []);
    })();
  }, [companyId]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <FileText className="size-5 text-brand" /> Invoices
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Invoices sent from operations (status SENT and later) appear here automatically.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice</th>
              <th className="px-4 py-3 font-medium">Trips</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Outstanding</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading
              ? Array.from({ length: 4 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="h-12 animate-pulse bg-muted/30" />
                  </tr>
                ))
              : items.map((inv) => (
                  <tr key={inv.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={linkPath(
                          `/client/invoices/${encodeURIComponent(inv.id)}?companyId=${encodeURIComponent(companyId)}`,
                        )}
                        className="text-brand hover:underline"
                      >
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{inv.tripCount}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatInr(String(inv.totalAmountInr))}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatInr(String(inv.outstandingInr))}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill tone={toneForStatus(inv.status)}>
                        {humanizeStatus(inv.status)}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && items.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-muted-foreground">
            No invoices yet. When finance sends an invoice to you from TMS, it will show up here.
          </p>
        ) : null}
      </div>
    </div>
  );
}
