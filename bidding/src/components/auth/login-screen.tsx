import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { LoginPasswordField } from "@/components/auth/login-password-field";
import { AuthShell } from "@/components/auth/auth-shell";
import { SubmitButton } from "@/components/auth/submit-button";
import { Input } from "@/components/ui/input";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";
import { signIn } from "@/lib/auth";
import { authFieldClass, authSubmitClass } from "@/components/auth/auth-field-styles";
import { withBasePath } from "@/lib/env";

const COPY = {
  client: {
    eyebrow: "Shipper console",
    title: "Welcome to Shipper Console",
    description: "Log in to manage your freight requirements, bids and shipments.",
    loginPath: "/client",
    otherLoginPath: "/vendor",
  },
  vendor: {
    eyebrow: "Vendor portal",
    title: "Welcome to Vendor Portal",
    description: "Log in to find loads, submit quotes and manage your operations.",
    loginPath: "/vendor",
    otherLoginPath: "/client",
  },
} as const;

export async function LoginScreen({
  persona,
  searchParams,
}: {
  persona: AuthPersona;
  searchParams?: { error?: string; registered?: string };
}) {
  await enforceRouteAccess("guest");
  const copy = COPY[persona];
  const params = searchParams ?? {};

  async function loginAction(formData: FormData) {
    "use server";

    try {
      await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirectTo: withBasePath("/dashboard"),
      });
    } catch (error) {
      if (error instanceof AuthError) {
        redirect(`${copy.loginPath}?error=invalid`);
      }
      throw error;
    }
  }

  return (
    <AuthShell
      persona={persona}
      showPersonaSwitch
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      footer={
        <>
          New to ShunLink?{" "}
          <Link href={persona === "vendor" ? "/vendor/register" : "/client/register"} className="text-link">
            {persona === "vendor" ? "Register as a Vendor" : "Create a Shipper Account"}
          </Link>
        </>
      }
    >
      {params.registered ? (
        <div
          className="mb-5 flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-success"
          role="status"
        >
          <CheckCircle2 className="size-4" /> Account created — sign in to continue.
        </div>
      ) : null}
      <form action={loginAction} className="space-y-4">
        <input type="hidden" name="as" value={persona} />
        <Input
          label="Work email / mobile number"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Enter your registered email or mobile"
          appearance="onDark"
          className={authFieldClass}
          required
        />
        <div className="space-y-1.5">
          <LoginPasswordField appearance="onDark" inputClassName={authFieldClass} />
          <div className="text-right">
            <Link
              href={`/forgot-password?as=${persona}`}
              className="text-xs font-medium text-white/75 underline decoration-white/40 underline-offset-2 hover:text-[#f5c518]"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        {params.error ? (
          <p
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            Invalid email or password.
          </p>
        ) : null}
        <SubmitButton
          pendingLabel="Signing in…"
          className={authSubmitClass}
        >
          {persona === "vendor" ? "Log In to Vendor Portal" : "Log In to Shipper Console"}
        </SubmitButton>
      </form>
    </AuthShell>
  );
}