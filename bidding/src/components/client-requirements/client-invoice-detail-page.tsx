"use client";

import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { TripDetailSkeleton } from "@/components/loading/workspace-skeletons";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { clientAssets } from "@/lib/client-assets";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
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
      const body = await parseJsonBody<
        InvoiceDetail & {
          error?: { message?: string };
        }
      >(response);
      setLoading(false);
      if (!response.ok) {
        setError(messageFromApiBody(body, "Could not load invoice", response.status));
        setDetail(null);
        return;
      }
      if (body) setDetail(body);
    })();
  }, [companyId, invoiceId, invoiceApiBase]);

  if (loading) {
    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.finance}
        title="Invoice"
        description="Loading tax invoice and payment history from TMS."
        titleIcon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={clientAssets.iconDocumentBlue} alt="" className="size-6 object-contain" />
        }
      >
        <TripDetailSkeleton />
      </ClientPageShell>
    );
  }

  if (error || !detail) {
    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.finance}
        title="Invoice"
        description="Tax invoice and payment history from TMS."
        titleIcon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={clientAssets.iconDocumentBlue} alt="" className="size-6 object-contain" />
        }
      >
        <Link
          href={listHref}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="size-4" /> Back to invoices
        </Link>
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error ?? "Invoice not found"}
        </p>
      </ClientPageShell>
    );
  }

  const balance = detail.snapshot.totalAmount - detail.snapshot.paidAmount;

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.finance}
      title={`Invoice ${detail.invoiceNumber}`}
      description="Tax invoice and payment history from TMS."
      titleLineClamp
      titleIcon={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clientAssets.iconDocumentBlue} alt="" className="size-6 object-contain" />
      }
      heroChildren={
        <Link
          href={listHref}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40"
        >
          <ArrowLeft className="size-4" />
          All invoices
        </Link>
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            href={listHref}
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="size-4" /> Back to invoices
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            {detail.issueDate ? (
              <span className="tabular-nums">Issued {formatDate(detail.issueDate)}</span>
            ) : null}
            {detail.dueDate ? (
              <span className="tabular-nums">Due {formatDate(detail.dueDate)}</span>
            ) : null}
            <StatusPill tone={toneForStatus(detail.status)}>
              {humanizeStatus(detail.status)}
            </StatusPill>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild className="rounded-full border-slate-200">
          <a href={pdfHref} target="_blank" rel="noopener noreferrer">
            <Download className="size-4" /> Download PDF
          </a>
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-4">
        <iframe
          title={`Tax invoice ${detail.invoiceNumber}`}
          srcDoc={detail.printHtml}
          className="min-h-[720px] w-full border-0 bg-white"
          style={{ height: "min(90vh, 820px)" }}
        />
      </div>

      {(detail.snapshot.paidAmount > 0 || balance > 0) && (
        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2 rounded-xl border border-slate-200/80 bg-white p-4 text-sm shadow-sm">
            {detail.snapshot.paidAmount > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <span>Paid</span>
                <span className="tabular-nums font-semibold">
                  {formatInr(String(detail.snapshot.paidAmount))}
                </span>
              </div>
            ) : null}
            {balance > 0 ? (
              <div className="flex justify-between font-semibold text-amber-800">
                <span>Balance due</span>
                <span className="tabular-nums">{formatInr(String(balance))}</span>
              </div>
            ) : null}
            <p className="text-xs text-slate-500">
              Total <span className="tabular-nums">{formatInr(String(detail.totalAmountInr))}</span>
            </p>
          </div>
        </div>
      )}

      {detail.payments.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <h3 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-[#0F172A]">
            Payment history
          </h3>
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 bg-[#F8FAFC] text-left text-xs font-semibold text-[#0F172A]">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {detail.payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 tabular-nums text-slate-700">{formatDate(p.paidAt)}</td>
                  <td className="px-4 py-2.5 tabular-nums font-medium text-[#0F172A]">
                    {formatInr(String(p.amount))}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{p.paymentMode ?? "—"}</td>
                  <td className="px-4 py-2.5 text-slate-600">{p.referenceNo ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </ClientPageShell>
  );
}