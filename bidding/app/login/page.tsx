import { redirect } from "next/navigation";

import { parseAuthPersona } from "@/components/auth/auth-persona";

/** Legacy `/login` — send users to persona-specific entry points. */
export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ as?: string; error?: string; registered?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const persona = parseAuthPersona(params.as);
  const target = persona === "vendor" ? "/vendor" : "/client";
  const qs = new URLSearchParams();
  if (params.error) qs.set("error", params.error);
  if (params.registered) qs.set("registered", params.registered);
  const query = qs.toString();
  redirect(query ? `${target}?${query}` : target);
}