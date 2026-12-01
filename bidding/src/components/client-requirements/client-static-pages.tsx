"use client";

import { FileText, Wallet } from "lucide-react";
import type { ReactNode } from "react";

function PlaceholderShell({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof FileText;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Icon className="size-5 text-brand" /> {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        {children ?? (
          <p className="text-sm text-muted-foreground">
            Documents from operations will appear here as your awarded loads progress through billing.
          </p>
        )}
      </div>
    </div>
  );
}

export function ClientInvoicesPage() {
  return (
    <PlaceholderShell
      icon={FileText}
      title="Invoices"
      description="Tax invoices and debit notes for completed moves, synced from your TMS account."
    >
      <p className="text-sm text-muted-foreground">
        No invoices are available in Bidding yet for this company. After indent and trip completion, finance
        will issue invoices in operations — they will list here in a future release.
      </p>
    </PlaceholderShell>
  );
}

export function ClientPaymentsPage() {
  return (
    <PlaceholderShell
      icon={Wallet}
      title="Payments"
      description="Track amounts due and payment status against your freight invoices."
    >
      <p className="text-sm text-muted-foreground">
        Payment history and outstanding balance will show here once billing is connected. Use Requirements and
        Carrier prices to award loads in the meantime.
      </p>
    </PlaceholderShell>
  );
}
