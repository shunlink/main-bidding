import { NextResponse } from "next/server";

import { verifyDatabaseConnection } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();

  try {
    await verifyDatabaseConnection();
    return NextResponse.json(
      {
        status: "ok",
        service: "shunlink-bidding",
        checks: {
          application: "up",
          database: "up",
        },
        latencyMs: Date.now() - startedAt,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        service: "shunlink-bidding",
        checks: {
          application: "up",
          database: "down",
        },
        latencyMs: Date.now() - startedAt,
      },
      { status: 503 },
    );
  }
}
