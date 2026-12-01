import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildPasswordResetChallengeCookie,
  readPasswordResetChallengeId,
} from "../../src/lib/otp/challenge-cookie";

describe("password reset challenge cookie", () => {
  it("binds challenge id to an HttpOnly cookie value", () => {
    process.env.AUTH_SECRET = "a".repeat(32);
    const challengeId = "clg_test_challenge";
    const cookie = buildPasswordResetChallengeCookie(challengeId);
    const request = new Request("https://example.test/verify", {
      headers: { cookie: cookie.header.split(";")[0] },
    });
    const parsed = readPasswordResetChallengeId(request);
    assert.equal(parsed, challengeId);
  });

  it("rejects forged cookie signatures", () => {
    process.env.AUTH_SECRET = "b".repeat(32);
    const request = new Request("https://example.test/verify", {
      headers: {
        cookie: "__Host-bidding-pwd-challenge=clg_x.forged",
      },
    });
    assert.equal(readPasswordResetChallengeId(request), null);
  });
});
