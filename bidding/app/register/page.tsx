import Link from "next/link";

import { parseAuthPersona } from "@/components/auth/auth-persona";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";

const REGISTER_COPY = {
  eyebrow: "Join the network",
  title: "Create your account",
  description: "Add your details and company information, then choose whether you ship or haul freight.",
} as const;

export default async function RegisterPage({
  searchParams,
}: {
  searchParams?: Promise<{ as?: string }>;
}) {
  await enforceRouteAccess("guest");
  const persona = parseAuthPersona((await searchParams)?.as);
  const copy = REGISTER_COPY;

  return (
    <AuthShell
      persona={persona}
      eyebrow={copy.eyebrow}
      title={copy.title}
      description={copy.description}
      footer={
        <>
          Already registered?{" "}
          <Link href={persona === "vendor" ? "/vendor" : "/client"} className="text-link">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm persona={persona} />
    </AuthShell>
  );
}
