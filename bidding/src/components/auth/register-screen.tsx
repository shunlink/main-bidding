import Link from "next/link";

import type { AuthPersona } from "@/components/auth/auth-persona";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";

const COPY = {
  client: {
    title: "Create your Shipper Account",
    description: "Register your company to post freight requirements, receive bids and manage shipments.",
    loginHref: "/client",
    signInLabel: "Log in to Shipper Console",
  },
  vendor: {
    title: "Register as a Vendor",
    description: "Join the marketplace to find loads, submit quotes and manage your fleet operations.",
    loginHref: "/vendor",
    signInLabel: "Log in to Vendor Portal",
  },
} as const;

export async function RegisterScreen({ persona }: { persona: AuthPersona }) {
  await enforceRouteAccess("guest");
  const copy = COPY[persona];

  return (
    <AuthShell
      persona={persona}
      showPersonaSwitch
      personaSwitchFlow="register"
      layout="register"
      title={copy.title}
      description={copy.description}
      footer={
        <>
          Already registered?{" "}
          <Link href={copy.loginHref} className="text-link">
            {copy.signInLabel}
          </Link>
        </>
      }
    >
      <RegisterForm persona={persona} />
    </AuthShell>
  );
}