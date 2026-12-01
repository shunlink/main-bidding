import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  AUTH_URL: z.string().url().optional(),
  NEXT_PUBLIC_BASE_PATH: z.string().default("/bidding"),
  BIDDING_TMS_ADMIN_SECRET: z.string().min(32).optional(),
  BIDDING_OUTBOX_PROCESSOR_SECRET: z.string().min(32).optional(),
  TMS_INTEGRATION_BASE_URL: z.string().url().optional(),
  BIDDING_TMS_INTEGRATION_SECRET: z.string().min(32).optional(),
  OUTBOX_MAX_RETRIES: z.coerce.number().int().positive().optional(),
  OUTBOX_POLL_INTERVAL_MS: z.coerce.number().int().positive().optional(),
  OUTBOX_PROCESSING_LEASE_MS: z.coerce.number().int().positive().optional(),
  /** Absolute origin for TMS-facing document URLs (defaults from AUTH_URL). */
  BIDDING_PUBLIC_ORIGIN: z.string().url().optional(),
  BIDDING_STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  BIDDING_STORAGE_LOCAL_PATH: z.string().optional(),
  BIDDING_DEV_OTP_ADAPTER: z.enum(["true", "false"]).optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_SECURE: z.enum(["true", "false"]).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().email().optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_FROM: z.string().optional(),
  PUSHER_APP_ID: z.string().optional(),
  PUSHER_KEY: z.string().optional(),
  PUSHER_SECRET: z.string().optional(),
  PUSHER_CLUSTER: z.string().optional(),
  BIDDING_HOUSE_VENDOR_COMPANY_ID: z.string().optional(),
  BIDDING_HOUSE_VENDOR_USER_ID: z.string().optional(),
  BIDDING_AUTO_OPENING_BID: z.enum(["true", "false", "1", "0", "yes", "no"]).optional(),
  BIDDING_OPENING_BID_MARGIN_RATE: z.coerce.number().min(0).max(0.99).optional(),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

/** @internal test helper */
export function resetEnvCacheForTests(): void {
  cached = null;
}

export function getEnv(): ServerEnv {
  if (cached) {
    return cached;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${message}`);
  }

  cached = parsed.data;
  return cached;
}

function normalizeBasePath(raw: string): string {
  if (raw === "" || raw === "/") {
    return "";
  }
  return raw.startsWith("/") ? raw.replace(/\/$/, "") : `/${raw.replace(/\/$/, "")}`;
}

/** Safe during build — reads public env only. */
export function getBasePath(): string {
  return normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH ?? "/bidding");
}

/**
 * Use for next/link, useRouter, and redirect() — Next.js adds basePath automatically.
 */
export function linkPath(path: string): string {
  return stripBasePath(path);
}

/** Strip configured base path so navigation helpers do not double-prefix. */
export function stripBasePath(path: string): string {
  const base = getBasePath();
  let normalized = path.startsWith("/") ? path : `/${path}`;
  if (!base) {
    return normalized;
  }
  // Collapse repeated prefixes (/bidding/bidding/login → /login).
  while (normalized === base || normalized.startsWith(`${base}/`)) {
    normalized = normalized === base ? "/" : normalized.slice(base.length) || "/";
  }
  return normalized;
}

/**
 * Prefix for fetch() and absolute URLs. Idempotent if path already includes base.
 * Do not use with next/link, redirect(), or router — Next.js adds basePath automatically.
 */
export function withBasePath(path: string): string {
  const base = getBasePath();
  const normalized = stripBasePath(path);
  if (!base) {
    return normalized;
  }
  return normalized === "/" ? base : `${base}${normalized}`;
}

const notificationSchema = z.object({
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_SECURE: z.enum(["true", "false"]).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().email().optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_FROM: z.string().optional(),
});

export function getNotificationEnv() {
  return notificationSchema.parse(process.env);
}

const storageSchema = z.object({
  BIDDING_STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  BIDDING_STORAGE_LOCAL_PATH: z.string().optional(),
});

export function getStorageEnv() {
  return storageSchema.parse(process.env);
}

export function getTmsAdminSecret(): string | undefined {
  return process.env.BIDDING_TMS_ADMIN_SECRET;
}

/** Bearer secret for outbox process/status endpoints (falls back to admin secret). */
export function getOutboxProcessorSecret(): string | undefined {
  return (
    process.env.BIDDING_OUTBOX_PROCESSOR_SECRET ?? process.env.BIDDING_TMS_ADMIN_SECRET
  );
}

export type OutboxProcessorConfig = {
  maxRetries: number;
  pollIntervalMs: number;
  processingLeaseMs: number;
};

const DEFAULT_OUTBOX_MAX_RETRIES = 25;
const DEFAULT_OUTBOX_POLL_INTERVAL_MS = 45_000;
const DEFAULT_OUTBOX_PROCESSING_LEASE_MS = 10 * 60 * 1000;

export function getOutboxProcessorConfig(): OutboxProcessorConfig {
  const env = getEnv();
  return {
    maxRetries: env.OUTBOX_MAX_RETRIES ?? DEFAULT_OUTBOX_MAX_RETRIES,
    pollIntervalMs: env.OUTBOX_POLL_INTERVAL_MS ?? DEFAULT_OUTBOX_POLL_INTERVAL_MS,
    processingLeaseMs:
      env.OUTBOX_PROCESSING_LEASE_MS ?? DEFAULT_OUTBOX_PROCESSING_LEASE_MS,
  };
}

export type TmsIntegrationConfig = {
  baseUrl: string;
  secret: string;
  publicOrigin: string;
};

let cachedIntegration: TmsIntegrationConfig | null | undefined;

export function getTmsIntegrationConfig(): TmsIntegrationConfig | null {
  if (cachedIntegration !== undefined) {
    return cachedIntegration;
  }
  const baseUrl = process.env.TMS_INTEGRATION_BASE_URL?.replace(/\/$/, "");
  const secret = process.env.BIDDING_TMS_INTEGRATION_SECRET;
  if (!baseUrl || !secret) {
    cachedIntegration = null;
    return null;
  }
  const authUrl = process.env.AUTH_URL;
  const publicOrigin =
    process.env.BIDDING_PUBLIC_ORIGIN ??
    (authUrl ? authUrl.replace(/\/api\/auth\/?$/, "") : "http://localhost:3001/bidding");
  cachedIntegration = { baseUrl, secret, publicOrigin };
  return cachedIntegration;
}

/** @internal test helper */
export function resetTmsIntegrationCacheForTests(): void {
  cachedIntegration = undefined;
}

/** Strip quotes, inline comments, and validate Pusher cluster codes (e.g. ap2). */
export function normalizePusherCluster(raw: string): string | null {
  const trimmed = raw.trim().replace(/["']/g, "");
  const withoutComment = trimmed.split("#")[0]?.trim() ?? "";
  if (!/^[a-z0-9]+$/i.test(withoutComment)) {
    return null;
  }
  return withoutComment;
}

export type PusherServerConfig = {
  appId: string;
  key: string;
  secret: string;
  cluster: string;
};

let cachedPusher: PusherServerConfig | null | undefined;

export function getPusherServerConfig(): PusherServerConfig | null {
  if (cachedPusher !== undefined) {
    return cachedPusher;
  }

  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const cluster = process.env.PUSHER_CLUSTER
    ? normalizePusherCluster(process.env.PUSHER_CLUSTER)
    : null;

  if (!appId || !key || !secret || !cluster) {
    cachedPusher = null;
    return null;
  }

  cachedPusher = { appId, key, secret, cluster };
  return cachedPusher;
}

/** @internal test helper */
export function resetPusherConfigCacheForTests(): void {
  cachedPusher = undefined;
}
