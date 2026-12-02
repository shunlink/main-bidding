"use client";

import { CheckCircle2, KeyRound, Loader2, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { postJson } from "@/components/auth/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

type Step = "identifier" | "otp" | "password" | "done";

export function ForgotPasswordFlow({ persona = "client" }: { persona?: AuthPersona }) {
  const [step, setStep] = useState<Step>("identifier");
  const [identifier, setIdentifier] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const loginHref = persona === "vendor" ? "/vendor" : "/client";

  async function submitIdentifier(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const value = String(form.get("identifier") ?? "");
    setIdentifier(value);
    const result = await postJson<{ message: string }>(
      "/api/auth/forgot-password/initiate",
      { identifier: value },
    );
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage(result.data.message);
    setStep("otp");
  }

  async function submitOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const result = await postJson<{ resetToken: string }>(
      "/api/auth/forgot-password/verify-otp",
      {
        identifier,
        otp: form.get("otp"),
      },
    );
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setResetToken(result.data.resetToken);
    setStep("password");
  }

  async function submitPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const result = await postJson<{ message: string }>(
      "/api/auth/forgot-password/reset",
      {
        resetToken,
        password: form.get("password"),
        passwordConfirm: form.get("passwordConfirm"),
      },
    );
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage(result.data.message);
    setStep("done");
  }

  const errorNode = error ? (
    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
      {error}
    </p>
  ) : null;

  const submit = (label: string) => (
    <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
      {loading ? <Loader2 className="animate-spin" /> : null}
      {label}
    </Button>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        {step === "done" ? (
          <div className="space-y-5 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-success/15 text-success">
              <CheckCircle2 className="size-7" />
            </span>
            <p className="text-sm text-muted-foreground" role="status">{message}</p>
            <Button asChild variant="brand" size="lg" className="w-full">
              <Link href={loginHref}>Back to sign in</Link>
            </Button>
          </div>
        ) : step === "password" ? (
          <form className="space-y-4" onSubmit={submitPassword}>
            <PasswordInput label="New password" name="password" required />
            <PasswordInput label="Confirm new password" name="passwordConfirm" required />
            {errorNode}
            {submit("Update password")}
          </form>
        ) : step === "otp" ? (
          <form className="space-y-4" onSubmit={submitOtp}>
            <p className="rounded-lg border border-brand/20 bg-brand/5 px-3 py-2 text-sm text-muted-foreground">{message}</p>
            <Input
              label="Verification code"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              icon={<KeyRound />}
              placeholder="••••••"
              className="font-mono text-lg tracking-[0.5em]"
              required
            />
            {errorNode}
            {submit("Verify code")}
          </form>
        ) : (
          <form className="space-y-4" onSubmit={submitIdentifier}>
            <Input
              label="Registered email or mobile"
              name="identifier"
              icon={<UserRound />}
              required
              autoComplete="username"
            />
            {errorNode}
            {submit("Send verification code")}
            <p className="text-center text-sm">
              <Link href={loginHref} className="text-link">
                Back to sign in
              </Link>
            </p>
          </form>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
