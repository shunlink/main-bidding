"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { postJson } from "@/components/auth/api-client";
import { cn } from "@/lib/utils";

type EmailVerificationBypassToggleProps = {
  /** When true, user has opted to skip email verification (bypass cookie). */
  initialSkip: boolean;
};

/**
 * Temporary dev toggle — remove when Resend email verification is always enforced.
 */
export function EmailVerificationBypassToggle({
  initialSkip,
}: EmailVerificationBypassToggleProps) {
  const router = useRouter();
  const [skip, setSkip] = useState(initialSkip);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onToggle(next: boolean) {
    setBusy(true);
    setError(null);
    const result = await postJson<{ skip: boolean }>("/api/verify/email-bypass", {
      skip: next,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSkip(next);
    router.refresh();
    if (next) {
      router.push("/dashboard");
    }
  }

  return (
    <div className="rounded-2xl border border-dashed border-warning/40 bg-warning/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">Email verification (temporary)</p>
          <p className="max-w-md text-xs text-muted-foreground">
            Turn off to enter the app without verifying email. Remove this control once Resend is
            configured in production.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={!skip}
          aria-label="Require email verification"
          disabled={busy}
          onClick={() => void onToggle(!skip)}
          className={cn(
            "relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50",
            skip ? "bg-muted" : "bg-brand",
          )}
        >
          <span
            className={cn(
              "pointer-events-none block size-6 rounded-full bg-white shadow transition-transform",
              skip ? "translate-x-1" : "translate-x-7",
            )}
          />
          {busy ? (
            <Loader2 className="absolute inset-0 m-auto size-4 animate-spin text-muted-foreground" />
          ) : null}
        </button>
      </div>
      <p className="mt-2 text-[11px] font-medium text-muted-foreground">
        {skip ? "Verification skipped — you can use the app." : "Verification required — verify email or turn off."}
      </p>
      {error ? (
        <p className="mt-2 text-sm text-destructive" role="alert">{error}</p>
      ) : null}
    </div>
  );
}
