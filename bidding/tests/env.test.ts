import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getEnv,
  normalizePusherCluster,
  resetEnvCacheForTests,
  stripBasePath,
  withBasePath,
} from "../src/lib/env";

describe("environment validation", () => {
  it("rejects missing AUTH_SECRET", () => {
    resetEnvCacheForTests();
    const previous = process.env.AUTH_SECRET;
    delete process.env.AUTH_SECRET;

    assert.throws(() => getEnv());

    process.env.AUTH_SECRET =
      previous ?? "test-secret-with-more-than-32-characters";
    resetEnvCacheForTests();
  });

  it("does not double-prefix navigation paths", () => {
    const previous = process.env.NEXT_PUBLIC_BASE_PATH;
    process.env.NEXT_PUBLIC_BASE_PATH = "/bidding";
    assert.equal(withBasePath("/login"), "/bidding/login");
    assert.equal(withBasePath("/bidding/login"), "/bidding/login");
    assert.equal(withBasePath("/bidding/bidding/login"), "/bidding/login");
    assert.equal(stripBasePath("/bidding/vendor"), "/vendor");
    assert.equal(stripBasePath("/bidding/bidding/login"), "/login");
    process.env.NEXT_PUBLIC_BASE_PATH = previous;
  });

  it("normalizes Pusher cluster env values", () => {
    assert.equal(normalizePusherCluster('ap2'), "ap2");
    assert.equal(normalizePusherCluster('"ap2" # Mumbai'), "ap2");
    assert.equal(normalizePusherCluster(""), null);
    assert.equal(normalizePusherCluster("bad cluster!"), null);
  });

  it("accepts a valid server environment", () => {
    resetEnvCacheForTests();
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ??
      "postgresql://bidding:bidding_dev_password@localhost:5433/shunlink_bidding";
    process.env.AUTH_SECRET =
      process.env.AUTH_SECRET ?? "test-secret-with-more-than-32-characters";

    const env = getEnv();
    assert.ok(env.DATABASE_URL.includes("postgresql"));
    assert.ok(env.AUTH_SECRET.length >= 32);
  });
});
