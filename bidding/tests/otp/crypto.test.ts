import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  generateNumericOtp,
  hashSecret,
  verifySecret,
} from "../../src/lib/otp/crypto";

describe("OTP crypto helpers", () => {
  it("generates numeric OTP of expected length", () => {
    const otp = generateNumericOtp();
    assert.match(otp, /^\d{6}$/);
  });

  it("hashes and verifies secrets without storing plaintext", () => {
    const otp = "123456";
    const stored = hashSecret(otp);
    assert.notEqual(stored, otp);
    assert.equal(verifySecret(otp, stored), true);
    assert.equal(verifySecret("000000", stored), false);
  });
});
