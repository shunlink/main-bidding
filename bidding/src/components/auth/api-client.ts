"use client";

import { withBasePath } from "@/lib/env";

export async function postJson<T>(
  path: string,
  body: unknown,
): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  const response = await fetch(withBasePath(path), {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as {
    error?: { message?: string };
  } & T;
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Request failed",
    };
  }
  return { ok: true, data: payload };
}

export async function patchJson<T>(
  path: string,
  body: unknown,
): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  const response = await fetch(withBasePath(path), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as {
    error?: { message?: string };
  } & T;
  if (!response.ok) {
    return {
      ok: false,
      message: payload.error?.message ?? "Request failed",
    };
  }
  return { ok: true, data: payload };
}
