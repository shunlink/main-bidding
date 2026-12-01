import { parseAuthPersona } from "@/components/auth/auth-persona";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordFlow } from "@/components/auth/forgot-password-flow";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams?: Promise<{ as?: string }>;
}) {
  await enforceRouteAccess("guest");
  const persona = parseAuthPersona((await searchParams)?.as);

  return (
    <AuthShell
      persona={persona}
      eyebrow="Account recovery"
      title="Reset your password"
      description="We'll send a one-time code to your registered email or mobile."
    >
      <ForgotPasswordFlow persona={persona} />
    </AuthShell>
  );
}
