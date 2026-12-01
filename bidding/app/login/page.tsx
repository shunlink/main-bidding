import { CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

import { parseAuthPersona } from "@/components/auth/auth-persona";
import { LoginPasswordField } from "@/components/auth/login-password-field";
import { AuthShell } from "@/components/auth/auth-shell";
import { SubmitButton } from "@/components/auth/submit-button";
import { Input } from "@/components/ui/input";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";
import { signIn } from "@/lib/auth";
import { withBasePath } from "@/lib/env";

const COPY = {
  client: {
    eyebrow: "Shipper console",
    title: "Welcome back",
    description: "Sign in to publish loads, compare carrier offers and award lanes.",
  },
  vendor: {
    eyebrow: "Carrier desk",
    title: "Back on the road",
    description: "Sign in to find matching loads, quote your price and track your bids.",
  },
} as const;

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; as?: string; registered?: string }>;
}) {
  await enforceRouteAccess("guest");
  const params = (await searchParams) ?? {};
  const persona = parseAuthPersona(params.as);
  const copy = COPY[persona];

  async function loginAction(formData: FormData) {
    "use server";

    const as = parseAuthPersona(String(formData.get("as") ?? ""));
    try {
      await signIn("credentials", {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        // Auth.js resolves redirectTo against the origin only, so basePath must be explicit.
        redirectTo: withBasePath("/dashboard"),
      });
    } catch (error) {
      if (error instanceof AuthError) {
        redirect(`/login?error=invalid&as=${as}`);
      }
      throw error;
    }
  }

  return (
    <AuthShell
      persona={persona}
      switchPath="/login"
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      footer={
        <>
          New to ShunLink?{" "}
          <Link href={`/register?as=${persona}`} className="text-link">
            {persona === "vendor" ? "Register your fleet" : "Create a shipper account"}
          </Link>
        </>
      }
    >
      {params.registered ? (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-success" role="status">
          <CheckCircle2 className="size-4" /> Account created — sign in to continue.
        </div>
      ) : null}
      <form action={loginAction} className="space-y-4">
        <input type="hidden" name="as" value={persona} />
        <Input
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          icon={<Mail />}
          required
        />
        <div className="space-y-1.5">
          <LoginPasswordField />
          <div className="text-right">
            <Link href={`/forgot-password?as=${persona}`} className="text-xs font-medium text-muted-foreground hover:text-brand">
              Forgot password?
            </Link>
          </div>
        </div>
        {params.error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
            Invalid email or password.
          </p>
        ) : null}
        <SubmitButton pendingLabel="Signing in…">
          {persona === "vendor" ? "Open carrier desk" : "Open shipper console"}
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
