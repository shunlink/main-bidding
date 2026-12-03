"use client";

import { AlertCircle, ArrowLeft, Award, Package } from "lucide-react";
import Link from "next/link";

import { RequirementHighlightCard } from "@/components/client-requirements/requirement-showcase";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { ShellTitleIcon } from "@/components/layout/shell-title-icon";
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
      showHero={false}
      eyebrow={CLIENT_HERO_EYEBROW.award}
      title="Award unavailable"
      description="This requirement cannot be awarded right now."
      titleIcon={<ShellTitleIcon icon={Award} />}
      heroChildren={
        <Link
          href={requirementsHref}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm transition hover:border-[#FACC15]/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/50"
        >
          <ArrowLeft className="size-3.5" />
          All requirements
        </Link>
      }
      contentClassName="max-w-3xl space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <RequirementHighlightCard
          index={0}
          tone="amber"
          label="Award status"
          value="Unavailable"
          caption="Check requirement stage in workspace"
          icon={AlertCircle}
        />
        <RequirementHighlightCard
          index={1}
          tone="blue"
          label="Next action"
          value="Review loads"
          caption="Return to your active requirements"
          icon={Package}
        />
      </div>

      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
            <AlertCircle className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Not ready for carrier award</p>
            <p className="mt-1 text-sm text-slate-600">{message}</p>
          </div>
        </div>
        <Link
          href={requirementsHref}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#eab308]"
        >
          <ArrowLeft className="size-3.5" />
          Back to requirements
        </Link>
      </section>
    </ClientPageShell>
  );
}
