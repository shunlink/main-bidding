"use client";

import { Building2, Mail, Phone, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { withBasePath } from "@/lib/env";

type OnboardingRow = {
  companyId: string;
  kind: string;
  companyStatus: string;
  application: { status: string } | null;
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

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const response = await fetch(withBasePath("/api/onboarding/status"), {
        credentials: "same-origin",
      });
      const body = (await response.json()) as {
        memberships?: OnboardingRow[];
        error?: { message?: string };
      };
      setLoading(false);
      if (!response.ok) {
        setError(body.error?.message ?? "Could not load profile");
        return;
      }
      setRows(body.memberships ?? []);
    })();
  }, []);

  const row = rows.find((r) => r.companyId === companyId && r.kind === "CLIENT");

  if (loading) {
    return <div className="mx-auto max-w-2xl h-48 animate-pulse rounded-2xl bg-muted" />;
  }

  if (error) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    );
  }

  const profile = row?.profile;
  const displayName = profile?.tradeName?.trim() || profile?.legalName?.trim() || "Your company";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Company profile</h2>
        <p className="text-sm text-muted-foreground">Account used for publishing loads and receiving invoices.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-start gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-brand/10 text-brand">
            <Building2 className="size-6" />
          </span>
          <div>
            <p className="text-xl font-bold tracking-tight">{displayName}</p>
            {profile?.legalName && profile.tradeName ? (
              <p className="text-xs text-muted-foreground">{profile.legalName}</p>
            ) : null}
            <div className="mt-2 flex flex-wrap gap-2">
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
        </div>

        <dl className="grid gap-4 sm:grid-cols-2 text-sm">
          <Field icon={Mail} label="Contact email" value={profile?.contactEmail} />
          <Field icon={Phone} label="Contact phone" value={profile?.contactPhone} />
          <Field
            icon={ShieldCheck}
            label="Location"
            value={[profile?.city, profile?.state].filter(Boolean).join(", ") || null}
          />
        </dl>

        <p className="text-xs text-muted-foreground">
          To update legal or GST details, use{" "}
          <a href={withBasePath("/onboarding")} className="font-medium text-brand hover:underline">
            Onboarding
          </a>
          .
        </p>
      </div>
    </div>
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
    <div className="rounded-xl border border-border bg-muted/20 px-4 py-3">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </dt>
      <dd className="mt-1 font-medium">{value?.trim() || "—"}</dd>
    </div>
  );
}
