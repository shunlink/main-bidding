import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  deriveOfferPresentationStatus,
} from "../../src/lib/bids/lifecycle";

describe("bid offer presentation status", () => {
  it("marks non-latest offers as superseded", () => {
    const status = deriveOfferPresentationStatus({
      bidStatus: "ACTIVE",
      latestOfferSide: "VENDOR",
      hasAcceptance: false,
      isLatestOffer: false,
      requirementStatus: "PUBLISHED",
      isAwardedBid: false,
    });
    assert.equal(status, "SUPERSEDED");
  });

  it("awaits client after vendor offer", () => {
    const status = deriveOfferPresentationStatus({
      bidStatus: "ACTIVE",
      latestOfferSide: "VENDOR",
      hasAcceptance: false,
      isLatestOffer: true,
      requirementStatus: "PUBLISHED",
      isAwardedBid: false,
    });
    assert.equal(status, "AWAITING_CLIENT");
  });

  it("shows agreed when acceptance exists", () => {
    const status = deriveOfferPresentationStatus({
      bidStatus: "ACTIVE",
      latestOfferSide: "CLIENT",
      hasAcceptance: true,
      isLatestOffer: true,
      requirementStatus: "PUBLISHED",
      isAwardedBid: false,
    });
    assert.equal(status, "AGREED");
  });
});
