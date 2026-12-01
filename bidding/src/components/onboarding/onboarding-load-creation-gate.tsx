"use client";

import { Clock, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { GlowCard } from "@/components/aceternity/glow-card";
import { Button } from "@/components/ui/button";
import { withBasePath } from "@/lib/env";
import {
  isCompanyVerifiedForOperations,
  isOnboardingAwaitingAdminReview,
  ONBOARDING_GATE_MESSAGE,
  shouldOfferOnboardingLink,
} from "@/lib/onboarding/verification";

type OnboardingLoadCreationGateProps = {
  companyId: string;
  kind: "CLIENT" | "VENDOR";
  message?: string;
};

type MembershipStatusRow = {
  companyId: string;
  kind: string;
  companyStatus: string;
  application: { status: string } | null;
};

export function OnboardingLoadCreationGate({
  companyId,
  kind,
  message = ONBOARDING_GATE_MESSAGE,
}: OnboardingLoadCreationGateProps) {
  const [loading, setLoading] = useState(true);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);
  const [companyStatus, setCompanyStatus] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setFetchError(null);
      const response = await fetch(withBasePath("/api/onboarding/status"), {
        credentials: "include",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setFetchError(
          payload?.error?.message ?? "Could not verify your onboarding status.",
        );
        setLoading(false);
        return;
      }
      const memberships = (payload?.memberships ?? []) as MembershipStatusRow[];
      const row = memberships.find(
        (m) => m.companyId === companyId && m.kind === kind,
      );
      setCompanyStatus(row?.companyStatus ?? null);
      setApplicationStatus(row?.application?.status ?? null);
      setLoading(false);
    })();
  }, [companyId, kind]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-10">
        <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
        <span className="sr-only">Checking verification status</span>
      </div>
    );
  }

  if (fetchError) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
        {fetchError}
      </p>
    );
  }

  if (
    isCompanyVerifiedForOperations(companyStatus ?? "", applicationStatus)
  ) {
    return null;
  }

  const awaitingReview = isOnboardingAwaitingAdminReview(applicationStatus);
  const Icon = awaitingReview ? Clock : Lock;

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <GlowCard className="max-w-md p-10 text-center shadow-lg">
        <span
          className="mx-auto grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground"
          aria-hidden
        >
          <Icon className="size-7" />
        </span>
        <h2 className="mt-6 text-xl font-semibold tracking-tight">
          Verification required
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
        {shouldOfferOnboardingLink(applicationStatus) ? (
          <Button asChild variant="brand" size="lg" className="mt-8">
            <Link href="/onboarding">Go to Onboarding</Link>
          </Button>
        ) : null}
      </GlowCard>
    </div>
  );
}

export function useOnboardingVerifiedForLoads(
  companyId: string,
  kind: "CLIENT" | "VENDOR",
): {
  loading: boolean;
  verified: boolean;
  error: string | null;
} {
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError(null);
      const response = await fetch(withBasePath("/api/onboarding/status"), {
        credentials: "include",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        setError(payload?.error?.message ?? "Could not load onboarding status.");
        setVerified(false);
        setLoading(false);
        return;
      }
      const memberships = (payload?.memberships ?? []) as MembershipStatusRow[];
      const row = memberships.find(
        (m) => m.companyId === companyId && m.kind === kind,
      );
      setVerified(
        isCompanyVerifiedForOperations(
          row?.companyStatus ?? "",
          row?.application?.status,
        ),
      );
      setLoading(false);
    })();
  }, [companyId, kind]);

  return { loading, verified, error };
}
