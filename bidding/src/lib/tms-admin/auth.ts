import { timingSafeEqual } from "node:crypto";

import { AppError } from "@/lib/security/errors";
import { getTmsAdminSecret } from "@/lib/env";
import { verifyTmsActorAttestation } from "@/lib/tms-admin/actor-attestation";

export type TmsAdminActor = {
  tmsUserId: string;
  email: string;
  role: string;
};

export function assertTmsAdminRequest(request: Request): TmsAdminActor {
  const secret = getTmsAdminSecret();
  if (!secret) {
    throw new AppError("TMS admin integration is not configured.", {
      statusCode: 503,
      code: "NOT_CONFIGURED",
      expose: true,
    });
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : "";

  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new AppError("Unauthorized.", {
      statusCode: 401,
      code: "UNAUTHORIZED",
      expose: true,
    });
  }

  const tmsUserId = request.headers.get("x-tms-actor-id")?.trim();
  const email = request.headers.get("x-tms-actor-email")?.trim().toLowerCase();
  const role = request.headers.get("x-tms-actor-role")?.trim();
  const timestampRaw = request.headers.get("x-tms-actor-timestamp")?.trim();
  const signature = request.headers.get("x-tms-actor-signature")?.trim();

  if (!tmsUserId || !email || !role || !timestampRaw || !signature) {
    throw new AppError("TMS actor attestation headers are required.", {
      statusCode: 400,
      code: "INVALID_ACTOR",
      expose: true,
    });
  }

  const timestampMs = Number(timestampRaw);
  if (!Number.isFinite(timestampMs)) {
    throw new AppError("Invalid TMS actor attestation timestamp.", {
      statusCode: 400,
      code: "INVALID_ACTOR",
      expose: true,
    });
  }

  const actor: TmsAdminActor = { tmsUserId, email, role };
  verifyTmsActorAttestation({
    secret,
    timestampMs,
    signature,
    actor,
  });

  return actor;
}

export function assertTmsAdminRole(actor: TmsAdminActor) {
  const allowed = ["Administrator", "Operations Manager", "Finance Manager"];
  if (!allowed.includes(actor.role)) {
    throw new AppError("Insufficient TMS permissions for bidding approval.", {
      statusCode: 403,
      code: "FORBIDDEN",
      expose: true,
    });
  }
}
