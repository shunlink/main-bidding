"use client";

import { ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { formatDate, formatInr } from "@/lib/format";
import { linkPath, withBasePath } from "@/lib/env";

type InvoiceDetail = {
  id: string;
  invoiceNumber: string;
  issueDate: string | null;
  dueDate: string | null;
  status: string;
  totalAmountInr: number;
  paidAmountInr: number;
  outstandingInr: number;
  printHtml: string;
  snapshot: {
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    status: string;
  };
  payments: Array<{
    id: string;
    amount: number;
    paidAt: string;
    paymentMode: string | null;
    referenceNo: string | null;
    recordedByName: string | null;
  }>;
};

type Props = {
  companyId: string;
  invoiceId: string;
};

export function ClientInvoiceDetailPage({ companyId, invoiceId }: Props) {
  const [detail, setDetail] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const listHref = linkPath(
    `/client/invoices?companyId=${encodeURIComponent(companyId)}`,
  );
  const invoiceApiBase = withBasePath(
    `/api/client/companies/${encodeURIComponent(companyId)}/tms/invoices`,
  );
  const pdfHref = `${invoiceApiBase}?invoiceId=${encodeURIComponent(invoiceId)}&format=pdf`;

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `${invoiceApiBase}?invoiceId=${encodeURIComponent(invoiceId)}`,
        { credentials: "same-origin" },
      );
      const body = (await response.json()) as InvoiceDetail & {
        error?: { message?: string };
      };
      setLoading(false);
      if (!response.ok) {
        setError(body.error?.message ?? "Could not load invoice");
        return;
      }
      setDetail(body);
    })();
  }, [companyId, invoiceId]);

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading invoice…
      </p>
    );
  }

  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link href={listHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Back to invoices
        </Link>
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error ?? "Invoice not found"}
        </p>
      </div>
    );
  }

  const balance = detail.snapshot.totalAmount - detail.snapshot.paidAmount;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href={listHref}
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to invoices
          </Link>
          <h2 className="text-2xl font-semibold tracking-tight">
            Invoice {detail.invoiceNumber}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {detail.issueDate ? <span>Issued {formatDate(detail.issueDate)}</span> : null}
            {detail.dueDate ? <span>Due {formatDate(detail.dueDate)}</span> : null}
            <StatusPill tone={toneForStatus(detail.status)}>
              {humanizeStatus(detail.status)}
            </StatusPill>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href={pdfHref} target="_blank" rel="noopener noreferrer">
            <Download className="size-4" /> Download PDF
          </a>
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card p-2 sm:p-4">
        <iframe
          title={`Tax invoice ${detail.invoiceNumber}`}
          srcDoc={detail.printHtml}
          className="min-h-[720px] w-full border-0 bg-white"
          style={{ height: "min(90vh, 820px)" }}
        />
      </div>

      {(detail.snapshot.paidAmount > 0 || balance > 0) && (
        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2 rounded-xl border border-border bg-muted/30 p-4 text-sm">
            {detail.snapshot.paidAmount > 0 ? (
              <div className="flex justify-between text-success">
                <span>Paid</span>
                <span className="font-mono tabular-nums">
                  {formatInr(String(detail.snapshot.paidAmount))}
                </span>
              </div>
            ) : null}
            {balance > 0 ? (
              <div className="flex justify-between font-semibold text-warning">
                <span>Balance due</span>
                <span className="font-mono tabular-nums">{formatInr(String(balance))}</span>
              </div>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Total {formatInr(String(detail.totalAmountInr))}
            </p>
          </div>
        </div>
      )}

      {detail.payments.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <h3 className="border-b border-border px-4 py-3 text-sm font-semibold">Payment history</h3>
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2 font-medium">Date</th>
                <th className="px-4 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Method</th>
                <th className="px-4 py-2 font-medium">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {detail.payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2">{formatDate(p.paidAt)}</td>
                  <td className="px-4 py-2 font-mono tabular-nums">{formatInr(String(p.amount))}</td>
                  <td className="px-4 py-2">{p.paymentMode ?? "—"}</td>
                  <td className="px-4 py-2">{p.referenceNo ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
