"use client";

import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  LineChart,
  Mail,
  MapPin,
  PencilLine,
  Phone,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

import { FormCardSkeleton } from "@/components/loading/workspace-skeletons";
import { ClientPageShell } from "@/components/layout/client-page-shell";
import { clientAssets } from "@/lib/client-assets";
import { messageFromApiBody, parseJsonBody } from "@/lib/api/client-fetch";
import { CLIENT_HERO_EYEBROW } from "@/lib/client-hero";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { MAIN_SITE_HREF } from "@/lib/main-site";
import { withBasePath } from "@/lib/env";
import { labelForKycDocumentType } from "@/lib/onboarding/kyc-document-labels";
import { requiredKycDocumentTypes } from "@/lib/onboarding/policy";
import { cn } from "@/lib/utils";

type KycDocumentRow = {
  id: string;
  documentType: string;
  originalFileName?: string;
  createdAt?: string;
};

type OnboardingRow = {
  companyId: string;
  kind: string;
  companyStatus: string;
  application: { status: string } | null;
  documents?: KycDocumentRow[];
  profile?: {
    legalName?: string;
    tradeName?: string | null;
    contactEmail?: string | null;
    contactPhone?: string | null;
    city?: string | null;
    state?: string | null;
  };
};

export function ClientProfilePage({ companyId }: { companyId: string }) {
  const [rows, setRows] = useState<OnboardingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"company" | "verification">("company");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const response = await fetch(withBasePath("/api/onboarding/status"), {
        credentials: "same-origin",
      });
      setError(null);
      const body = await parseJsonBody<{
        memberships?: OnboardingRow[];
        error?: { message?: string };
      }>(response);
      setLoading(false);
      if (!response.ok) {
        setError(messageFromApiBody(body, "Could not load profile", response.status));
        setRows([]);
        return;
      }
      setRows(body?.memberships ?? []);
    })();
  }, []);

  const row = rows.find((r) => r.companyId === companyId && r.kind === "CLIENT");

  if (loading) {
    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.account}
        title="Profile"
        description="Manage company details, contacts, and verification status in one place."
      >
        <FormCardSkeleton rows={5} />
      </ClientPageShell>
    );
  }

  if (error) {
    return (
      <ClientPageShell
        eyebrow={CLIENT_HERO_EYEBROW.account}
        title="Profile"
        description="Manage company details, contacts, and verification status in one place."
      >
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      </ClientPageShell>
    );
  }

  const profile = row?.profile;
  const displayName = profile?.tradeName?.trim() || profile?.legalName?.trim() || "Your company";
  const location = [profile?.city, profile?.state].filter(Boolean).join(", ");
  const kycDocuments = row?.documents ?? [];
  const requiredDocTypes =
    row?.kind === "CLIENT" || row?.kind === "VENDOR"
      ? requiredKycDocumentTypes(row.kind)
      : [];
  const uploadedTypes = new Set(kycDocuments.map((d) => d.documentType));

  return (
    <ClientPageShell
      eyebrow={CLIENT_HERO_EYEBROW.account}
      title="Profile"
      description="Company details and verification status."
      titleIcon={
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clientAssets.badgeSettings} alt="" className="size-6 object-contain" />
      }
      heroFooter={
        <div className="flex flex-wrap gap-2">
          <TabButton active={tab === "company"} onClick={() => setTab("company")} icon={Building2} inHero>
            Company profile
          </TabButton>
          <TabButton
            active={tab === "verification"}
            onClick={() => setTab("verification")}
            icon={ShieldCheck}
            inHero
          >
            Verification and compliance
          </TabButton>
        </div>
      }
    >
      {tab === "company" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">Company information</h3>
                <p className="text-xs text-slate-500">Your registered business and contact details.</p>
              </div>
              <a
                href={withBasePath("/onboarding")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#f5c518] hover:bg-[#fff8dc]"
              >
                <PencilLine className="size-3.5" /> Edit details
              </a>
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field icon={Building2} label="Company name" value={profile?.legalName || displayName} />
              <Field icon={Building2} label="Trade name" value={profile?.tradeName} />
              <Field icon={Mail} label="Contact email" value={profile?.contactEmail} />
              <Field icon={Phone} label="Contact phone" value={profile?.contactPhone} />
              <Field icon={MapPin} label="Location" value={location || null} />
            </dl>
          </section>
          <aside className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-3 right-3 grid w-24 place-items-center rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-400"
              >
                <LineChart className="size-10" strokeWidth={1.5} />
              </span>
              <p className="relative max-w-[70%] text-lg font-bold leading-tight">{displayName}</p>
              {profile?.legalName && profile.legalName !== displayName ? (
                <p className="relative mt-1 max-w-[70%] text-xs text-slate-500">{profile.legalName}</p>
              ) : null}
              <div className="relative mt-3 flex flex-wrap gap-2">
                {row?.application?.status ? (
                  <StatusPill tone={toneForStatus(row.application.status)}>
                    {humanizeStatus(row.application.status)}
                  </StatusPill>
                ) : null}
                {row?.companyStatus ? (
                  <StatusPill tone={toneForStatus(row.companyStatus)}>
                    {humanizeStatus(row.companyStatus)}
                  </StatusPill>
                ) : null}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold">
                <Zap className="size-4 text-amber-500" /> Quick actions
              </p>
              <a href={MAIN_SITE_HREF} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3 hover:bg-slate-50">
                <span>
                  <span className="block text-sm font-medium">Visit ShunLink website</span>
                  <span className="block text-xs text-slate-500">Services, network, and platform updates.</span>
                </span>
                <ExternalLink className="size-4 shrink-0 text-slate-400" />
              </a>
              <a href={withBasePath("/onboarding")} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3 hover:bg-slate-50">
                <span>
                  <span className="block text-sm font-medium">Verification</span>
                  <span className="block text-xs text-slate-500">Update documents and compliance details.</span>
                </span>
                <ShieldCheck className="size-4 shrink-0 text-slate-400" />
              </a>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <a
              href={withBasePath("/onboarding")}
              className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#f5c518] hover:bg-[#fff8dc]"
            >
              <PencilLine className="size-3.5" /> Upload or replace on onboarding
            </a>
            <h3 className="font-semibold">Verification and compliance</h3>
            <p className="mt-1 text-sm text-slate-500">
              Application status and every KYC document submitted during onboarding.
            </p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field
                icon={ShieldCheck}
                label="Application"
                value={row?.application?.status ? humanizeStatus(row.application.status) : null}
              />
              <Field
                icon={Building2}
                label="Company status"
                value={row?.companyStatus ? humanizeStatus(row.companyStatus) : null}
              />
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <h3 className="font-semibold">Onboarding documents</h3>
            <p className="mt-1 text-sm text-slate-500">
              {requiredDocTypes.length > 0
                ? `${uploadedTypes.size} of ${requiredDocTypes.length} required document types on file.`
                : "Documents stored privately and reviewed by ShunLink."}
            </p>

            {requiredDocTypes.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {requiredDocTypes.map((type) => {
                  const onFile = uploadedTypes.has(type);
                  return (
                    <li
                      key={type}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                        onFile
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-200 bg-amber-50 text-amber-900",
                      )}
                    >
                      <CheckCircle2 className={cn("size-3.5", onFile ? "text-emerald-600" : "text-amber-500")} />
                      {labelForKycDocumentType(type)}
                      {onFile ? " · on file" : " · missing"}
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {kycDocuments.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                No documents uploaded yet. Add KYC files from onboarding to complete verification.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-100">
                {[...kycDocuments]
                  .sort(
                    (a, b) =>
                      new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
                  )
                  .map((doc) => (
                    <li
                      key={doc.id}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600">
                          <FileText className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900">{labelForKycDocumentType(doc.documentType)}</p>
                          <p className="truncate text-xs text-slate-500">
                            {doc.originalFileName?.trim() || "Uploaded file"}
                            {doc.createdAt
                              ? ` · ${new Date(doc.createdAt).toLocaleDateString(undefined, {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}`
                              : null}
                          </p>
                        </div>
                      </div>
                      <a
                        href={withBasePath(`/api/onboarding/documents/${doc.id}/download`)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#f5c518] hover:bg-[#fff8dc]"
                      >
                        Download <ExternalLink className="size-3.5" />
                      </a>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </ClientPageShell>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
  inHero = false,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Building2;
  children: string;
  inHero?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]/40",
        inHero
          ? active
            ? "bg-[#FACC15] text-[#0F172A] shadow-sm"
            : "border border-white/20 bg-white/10 text-white hover:bg-white/15"
          : active
            ? "bg-[#FACC15] font-semibold text-[#0F172A] shadow-sm"
            : "border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-100",
      )}
    >
      <Icon className="size-4" />
      {children}
    </button>
  );
}

function Field({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Icon className="size-3.5" /> {label}
      </dt>
      <dd className="mt-1 font-medium">{value?.trim() || "—"}</dd>
    </div>
  );
}
