import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { tmsVerifyCredentialsResponseSchema } from "../../src/lib/integration/tms-schemas";

describe("tmsVerifyCredentialsResponseSchema", () => {
  it("accepts a TMS verify-credentials success payload", () => {
    const parsed = tmsVerifyCredentialsResponseSchema.safeParse({
      success: true,
      user: {
        email: "ops@acme.in",
        name: "Ops User",
        passwordHash: "$2a$10$abcdefghijklmnopqrstuv",
        phone: "9876543210",
        emailVerified: true,
      },
      company: {
        kind: "CLIENT",
        legalName: "Acme Logistics Pvt Ltd",
        tmsCompanyId: "tms-client-42",
      },
    });
    assert.equal(parsed.success, true);
  });

  it("rejects success=false shapes", () => {
    const parsed = tmsVerifyCredentialsResponseSchema.safeParse({
      success: false,
      user: null,
      company: null,
    });
    assert.equal(parsed.success, false);
  });
});
