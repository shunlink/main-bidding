/// <reference types="@cloudflare/workers-types" />

import path from "node:path";

export type AppBindings = {
  DB: D1Database;
  FILES: R2Bucket;
  RESEND_API_KEY?: string;
  RESEND_WEBHOOK_SECRET?: string;
  WEBMAIL_HRITESH_HASH?: string;
  WEBMAIL_GAURAV_HASH?: string;
  WEBMAIL_SUUNIL_HASH?: string;
  WEBMAIL_FOUNDER_HASH?: string;
};

const RUNTIME_SECRET_KEYS = [
  "RESEND_API_KEY",
  "RESEND_WEBHOOK_SECRET",
  "WEBMAIL_HRITESH_HASH",
  "WEBMAIL_GAURAV_HASH",
  "WEBMAIL_SUUNIL_HASH",
  "WEBMAIL_FOUNDER_HASH",
] as const;

let bindings: AppBindings | null = null;

function runtimeSecrets(): Partial<AppBindings> {
  const out: Partial<AppBindings> = {};
  for (const key of RUNTIME_SECRET_KEYS) {
    const value = process.env[key]?.trim();
    if (value) out[key] = value;
  }
  return out;
}

export async function initCloudflareBindings(): Promise<AppBindings> {
  if (bindings) return bindings;

  const { getPlatformProxy } = await import("wrangler");
  const configPath = path.join(process.cwd(), "wrangler.json");
  const proxy = await getPlatformProxy<AppBindings>({
    configPath,
    persist: { path: ".wrangler/state" },
  });

  bindings = { ...proxy.env, ...runtimeSecrets() };
  return bindings;
}

function requireBindings(): AppBindings {
  if (!bindings) {
    throw new Error(
      "Cloudflare bindings are not initialized. The Next.js instrumentation hook must run before using D1 or R2.",
    );
  }
  return bindings;
}

export const env: AppBindings = new Proxy({} as AppBindings, {
  get(_target, property) {
    return requireBindings()[property as keyof AppBindings];
  },
});
