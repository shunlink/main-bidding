import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildWorkspaceNav } from "../src/components/layout/workspace-nav";
import type { BiddingAccess } from "../src/lib/authorization/bidding-access";

function access(partial: Partial<BiddingAccess>): BiddingAccess {
  return {
    userId: "u1",
    emailVerified: true,
    phoneVerified: true,
    contactsVerified: true,
    hasClient: false,
    hasVendor: true,
    portal: "vendor",
    clientApproved: false,
    vendorApproved: true,
    needsVerify: false,
    needsOnboarding: false,
    homePath: "/vendor/dashboard",
    ...partial,
  };
}

describe("buildWorkspaceNav", () => {
  it("hides client nav for vendor-only accounts", () => {
    const nav = buildWorkspaceNav(access({}), "/vendor/dashboard");
    assert.ok(nav.some((item) => item.href === "/vendor/dashboard"));
    assert.ok(!nav.some((item) => item.href === "/client/requirements"));
  });

  it("omits verify and onboarding when complete", () => {
    const nav = buildWorkspaceNav(access({}), "/vendor/dashboard");
    assert.ok(!nav.some((item) => item.href === "/verify"));
    assert.ok(!nav.some((item) => item.href === "/onboarding"));
  });

  it("shows setup links only when needed", () => {
    const nav = buildWorkspaceNav(
      access({ needsVerify: true, needsOnboarding: true, homePath: "/verify" }),
      "/verify",
    );
    assert.ok(nav.some((item) => item.href === "/verify"));
    assert.ok(nav.some((item) => item.href === "/onboarding"));
  });
});
