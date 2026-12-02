"use client";

import { ArrowRight, Gavel } from "lucide-react";

import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AsyncSection } from "@/components/motion/async-section";
import { AttentionAlert } from "@/components/motion/focus-attention";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { VendorMyBidsTable } from "@/components/vendor/vendor-my-bids-table";
import { fetchVendorMyBids } from "@/features/vendor/api";
import type { VendorMyBidListItem } from "@/features/vendor/types";
import { linkPath } from "@/lib/env";

export function VendorMyBidsPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<VendorMyBidListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const result = await fetchVendorMyBids(companyId, { page: 1, pageSize: 50 });
      setLoading(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setItems(result.data.items);
    })();
  }, [companyId]);

  return (
    <VendorPageShell
      eyebrow="Carrier desk"
      title="My bids"
      description="Every quote you have placed on open loads — status, rate, and deal room access."
      titleIcon={<ShellTitleIcon icon={Gavel} />}
    >
      {error ? <AttentionAlert>{error}</AttentionAlert> : null}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]">
        <AsyncSection
          loading={loading}
          skeleton={<VendorMyBidsTable companyId={companyId} items={[]} loading />}
        >
          <VendorMyBidsTable companyId={companyId} items={items} loading={false} />
        </AsyncSection>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>
            {loading ? "Loading…" : `${items.length} quote${items.length === 1 ? "" : "s"} shown`}
          </span>
          <Link
            href={linkPath("/vendor/requirements")}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-[#0F172A]"
          >
            Find more loads <ArrowRight className="size-3.5" />
          </Link>
        </footer>
      </section>
    </VendorPageShell>
  );
}