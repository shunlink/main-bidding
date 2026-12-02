"use client";

import { Building2, Loader2, Mail, Phone, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { postJson } from "@/components/auth/api-client";
import { Button } from "@/components/ui/button";
import { Input, inputBaseClass } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      <legend className="mb-1 block w-full text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export function RegisterForm({ persona: personaFromUrl = "client" }: { persona?: AuthPersona }) {
  const router = useRouter();
  const [persona, setPersona] = useState<AuthPersona>(personaFromUrl);
  const [values, setValues] = useState<Values>(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPersona(personaFromUrl);
  }, [personaFromUrl]);

  const set = (key: keyof Values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const score = passwordScore(values.password);
  const companyLabel = persona === "vendor" ? "Transport company name" : "Company name";

  function onRoleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next: AuthPersona = event.target.value === "vendor" ? "vendor" : "client";
    setPersona(next);
    router.replace(`/register?as=${next}`, { scroll: false });
  }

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
          icon={<User />}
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
            icon={<Mail />}
            value={values.email}
            onChange={set("email")}
            placeholder="you@company.com"
          />
          <Input
            label="Mobile"
            name="mobile"
            type="tel"
            required
            autoComplete="tel"
            icon={<Phone />}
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
                      ? "bg-destructive"
                      : score === 2
                        ? "bg-warning"
                        : "bg-success"
                    : "bg-muted",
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
          value={values.passwordConfirm}
          onChange={set("passwordConfirm")}
        />
      </FormSection>

      <FormSection title="Firm details">
        <Input
          label={companyLabel}
          name="companyName"
          required
          icon={<Building2 />}
          value={values.companyName}
          onChange={set("companyName")}
          placeholder={persona === "vendor" ? "e.g. North Star Logistics" : "e.g. Acme Manufacturing"}
        />
        <Input
          label="Company PAN"
          name="pan"
          required
          maxLength={10}
          value={values.pan}
          onChange={set("pan")}
          placeholder="AAACA1234A"
          className="font-mono uppercase tracking-wider"
        />
        <Input
          label="GSTIN"
          name="gstin"
          required
          maxLength={15}
          value={values.gstin}
          onChange={set("gstin")}
          placeholder="27AAACA1234A1Z5"
          className="font-mono uppercase tracking-wider"
        />
      </FormSection>

      <FormSection title="Account role">
        <div className="space-y-1.5">
          <Label htmlFor="accountRole" className="text-[13px] text-foreground/85">
            I am registering as
          </Label>
          <select
            id="accountRole"
            name="accountRole"
            required
            value={persona}
            onChange={onRoleChange}
            className={cn(inputBaseClass, "cursor-pointer")}
          >
            <option value="client">Client — I ship freight</option>
            <option value="vendor">Vendor — I haul freight</option>
          </select>
          <p className="text-xs text-muted-foreground">Shippers publish loads; vendors quote and haul freight.</p>
        </div>
      </FormSection>

      {error ? <ErrorText message={error} /> : null}

      <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="animate-spin" /> Creating account…
          </>
        ) : persona === "vendor" ? (
          "Create carrier account"
        ) : (
          "Create shipper account"
        )}
      </Button>
    </form>
  );
}

function ErrorText({ message }: { message: string }) {
  return (
    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}