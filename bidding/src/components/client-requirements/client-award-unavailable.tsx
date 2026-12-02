"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ClientPageShell } from "@/components/layout/client-page-shell";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { linkPath } from "@/lib/env";

export function ClientAwardUnavailable({
  message,
  companyId,
}: {
  message: string;
  companyId: string;
}) {
  const requirementsHref = linkPath(
    `/client/requirements?companyId=${encodeURIComponent(companyId)}`,
  );

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.award}
      title="Award load"
      description="Select a curated carrier rate to lock in this requirement."
      heroChildren={
        <Link
          href={requirementsHref}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40"
        >
          <ArrowLeft className="size-4" />
          All requirements
        </Link>
      }
      contentClassName="max-w-lg"
    >
      <p className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 text-center text-sm text-slate-600 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
        {message}
      </p>
    </ClientPageShell>
  );
}