import { createHmac, timingSafeEqual } from "node:crypto";

import { AppError } from "@/lib/security/errors";

const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export type AttestedTmsActor = {
  tmsUserId: string;
  email: string;
  role: string;
};

function attestationPayload(
  timestampMs: number,
  actor: AttestedTmsActor,
): string {
  return `${timestampMs}|${actor.tmsUserId}|${actor.email}|${actor.role}`;
}

export function signTmsActorAttestation(
  actor: AttestedTmsActor,
  secret: string,
  timestampMs = Date.now(),
): { timestampMs: number; signature: string } {
  const signature = createHmac("sha256", secret)
    .update(attestationPayload(timestampMs, actor))
    .digest("base64url");
  return { timestampMs, signature };
}

export function verifyTmsActorAttestation(input: {
  secret: string;
  timestampMs: number;
  signature: string;
  actor: AttestedTmsActor;
}): void {
  const skew = Math.abs(Date.now() - input.timestampMs);
  if (skew > MAX_CLOCK_SKEW_MS) {
    throw new AppError("TMS actor attestation expired.", {
      statusCode: 401,
      code: "ATTESTATION_EXPIRED",
      expose: true,
    });
  }

  const expected = createHmac("sha256", input.secret)
    .update(attestationPayload(input.timestampMs, input.actor))
    .digest("base64url");

  const a = Buffer.from(input.signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new AppError("Invalid TMS actor attestation.", {
      statusCode: 401,
      code: "ATTESTATION_INVALID",
      expose: true,
    });
  }
}
