import { redirect } from "next/navigation";

import { parseAuthPersona } from "@/components/auth/auth-persona";

/** Legacy `/register` — separate shipper vs vendor signup routes. */
export default async function RegisterPage({
  searchParams,
}: {
  searchParams?: Promise<{ as?: string }>;
}) {
  const persona = parseAuthPersona((await searchParams)?.as);
  redirect(persona === "vendor" ? "/vendor/register" : "/client/register");
}