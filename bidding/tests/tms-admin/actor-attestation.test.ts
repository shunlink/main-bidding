import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  signTmsActorAttestation,
  verifyTmsActorAttestation,
} from "../../src/lib/tms-admin/actor-attestation";

describe("TMS actor attestation", () => {
  it("accepts a valid signature from the trusted proxy", () => {
    const secret = "x".repeat(32);
    const actor = {
      tmsUserId: "USR-SUUNIL",
      email: "suunil@shunlink.in",
      role: "Administrator",
    };
    const { timestampMs, signature } = signTmsActorAttestation(
      actor,
      secret,
      Date.now(),
    );
    verifyTmsActorAttestation({
      secret,
      timestampMs,
      signature,
      actor,
    });
    assert.ok(true);
  });

  it("rejects tampered actor email", () => {
    const secret = "y".repeat(32);
    const actor = {
      tmsUserId: "USR-SUUNIL",
      email: "suunil@shunlink.in",
      role: "Administrator",
    };
    const { timestampMs, signature } = signTmsActorAttestation(
      actor,
      secret,
      Date.now(),
    );
    assert.throws(() =>
      verifyTmsActorAttestation({
        secret,
        timestampMs,
        signature,
        actor: { ...actor, email: "attacker@example.com" },
      }),
    );
  });
});
