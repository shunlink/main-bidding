"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authFieldClass, authSubmitClass } from "@/components/auth/auth-field-styles";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { postJson } from "@/components/auth/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { cn } from "@/lib/utils";

type Values = {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  passwordConfirm: string;
  companyName: string;
  pan: string;
  gstin: string;
};

const EMPTY: Values = {
  fullName: "",
  email: "",
  mobile: "",
  password: "",
  passwordConfirm: "",
  companyName: "",
  pan: "",
  gstin: "",
};

function passwordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

function FormSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("space-y-4", className)}>
      <legend className="mb-1 block w-full text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export function RegisterForm({ persona }: { persona: AuthPersona }) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key: keyof Values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const score = passwordScore(values.password);
  const companyLabel = persona === "vendor" ? "Transport company name" : "Company name";
  const submitLabel =
    persona === "vendor" ? "Create Vendor Account" : "Create Shipper Account";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (values.password !== values.passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const result = await postJson<{ message: string }>("/api/register", {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      mobile: values.mobile.trim(),
      password: values.password,
      passwordConfirm: values.passwordConfirm,
      accountType: persona === "vendor" ? "VENDOR" : "CLIENT",
      companyName: values.companyName.trim(),
      pan: values.pan.trim(),
      isGstRegistered: true,
      gstin: values.gstin.trim(),
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push(persona === "vendor" ? "/vendor?registered=1" : "/client?registered=1");
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <FormSection title="Name details">
        <Input
          label="Full name"
          name="fullName"
          required
          autoComplete="name"
          appearance="onDark"
          className={authFieldClass}
          value={values.fullName}
          onChange={set("fullName")}
          placeholder="Aarav Sharma"
        />
      </FormSection>

      <FormSection title="Contact details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Work email"
            name="email"
            type="email"
            required
            autoComplete="email"
            appearance="onDark"
            className={authFieldClass}
            value={values.email}
            onChange={set("email")}
            placeholder="you@company.com"
          />
          <Input
            label="Mobile number"
            name="mobile"
            type="tel"
            required
            autoComplete="tel"
            appearance="onDark"
            className={authFieldClass}
            value={values.mobile}
            onChange={set("mobile")}
            placeholder="98765 43210"
          />
        </div>
        <div className="space-y-2">
          <PasswordInput
            label="Password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            appearance="onDark"
            showIcon={false}
            className={authFieldClass}
            value={values.password}
            onChange={set("password")}
            placeholder="At least 8 characters"
          />
          <div className="flex gap-1" aria-hidden>
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  idx < score
                    ? score <= 1
                      ? "bg-red-400"
                      : score === 2
                        ? "bg-[#f5c518]"
                        : "bg-emerald-400"
                    : "bg-white/15",
                )}
              />
            ))}
          </div>
        </div>
        <PasswordInput
          label="Confirm password"
          name="passwordConfirm"
          required
          autoComplete="new-password"
          appearance="onDark"
          showIcon={false}
          className={authFieldClass}
          value={values.passwordConfirm}
          onChange={set("passwordConfirm")}
          placeholder="Re-enter password"
        />
      </FormSection>

      <FormSection title="Firm details">
        <Input
          label={companyLabel}
          name="companyName"
          required
          appearance="onDark"
          className={authFieldClass}
          value={values.companyName}
          onChange={set("companyName")}
          placeholder={
            persona === "vendor" ? "e.g. North Star Logistics" : "e.g. Acme Manufacturing"
          }
        />
        <Input
          label="Company PAN"
          name="pan"
          required
          maxLength={10}
          appearance="onDark"
          className={cn(authFieldClass, "font-mono uppercase tracking-wider")}
          value={values.pan}
          onChange={set("pan")}
          placeholder="AAACA1234A"
        />
        <Input
          label="GSTIN"
          name="gstin"
          required
          maxLength={15}
          appearance="onDark"
          className={cn(authFieldClass, "font-mono uppercase tracking-wider")}
          value={values.gstin}
          onChange={set("gstin")}
          placeholder="27AAACA1234A1Z5"
        />
      </FormSection>

      {error ? <ErrorText message={error} /> : null}

      <Button
        type="submit"
        variant="brand"
        size="lg"
        className={cn("w-full", authSubmitClass)}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" /> Creating account…
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}

function ErrorText({ message }: { message: string }) {
  return (
    <p
      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      role="alert"
    >
      {message}
    </p>
  );
}