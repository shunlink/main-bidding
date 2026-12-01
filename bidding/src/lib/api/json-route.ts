import { NextResponse } from "next/server";

import { toSafeClientMessage } from "@/lib/security/errors";

export function jsonOk<T>(body: T, init?: ResponseInit) {
  return NextResponse.json(body, { status: 200, ...init });
}

export function jsonError(error: unknown) {
  const safe = toSafeClientMessage(error);
  return NextResponse.json(safe.body, { status: safe.statusCode });
}
