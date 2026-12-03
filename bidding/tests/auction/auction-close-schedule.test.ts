import assert from "node:assert/strict";
import test from "node:test";

import {
  MIN_BID_DURATION_HOURS,
  MIN_EFFECTIVE_BID_HOURS,
  assertCanStartAuction,
  assertValidBidDurationHours,
  computeEffectiveBidDurationHours,
  computeScheduledCloseAt,
  isAuctionBiddingOpen,
  isAuctionPastClose,
} from "../../src/lib/auction/auction-close-schedule";
import { AppError } from "../../src/lib/security/errors";

const H = 60 * 60 * 1000;

test("assertValidBidDurationHours rejects < 2", () => {
  assert.throws(() => assertValidBidDurationHours(1), (err) => {
    assert.ok(err instanceof AppError);
    assert.equal((err as AppError).code, "BID_DURATION_TOO_SHORT");
    return true;
  });
});

test("computeEffectiveBidDurationHours subtracts 1 hour buffer", () => {
  assert.equal(computeEffectiveBidDurationHours(6), 5);
  assert.equal(computeEffectiveBidDurationHours(2), MIN_EFFECTIVE_BID_HOURS);
  assert.equal(computeEffectiveBidDurationHours(2.5), 1.5);
});

test("computeScheduledCloseAt gives vendors client duration minus 1 hour when pickup cap is later", () => {
  const startedAt = new Date("2026-12-01T10:00:00.000Z");
  const pickupAt = "2026-12-01T20:00:00.000Z";
  const close = computeScheduledCloseAt({
    startedAt,
    bidDurationHours: 6,
    pickupAtIso: pickupAt,
  });
  assert.equal(close.toISOString(), "2026-12-01T15:00:00.000Z");
});

test("computeScheduledCloseAt capped by pickup minus 1 hour", () => {
  const startedAt = new Date("2026-12-01T10:00:00.000Z");
  const pickupAt = "2026-12-01T14:00:00.000Z";
  const close = computeScheduledCloseAt({
    startedAt,
    bidDurationHours: 6,
    pickupAtIso: pickupAt,
  });
  assert.equal(close.toISOString(), "2026-12-01T13:00:00.000Z");
});

test("assertCanStartAuction requires at least MIN effective hours of remaining window", () => {
  const startedAt = new Date("2026-12-01T10:00:00.000Z");
  const pickupAt = "2026-12-01T11:30:00.000Z";
  assert.throws(
    () =>
      assertCanStartAuction({
        startedAt,
        bidDurationHours: 6,
        pickupAtIso: pickupAt,
      }),
    (err) => {
      assert.ok(err instanceof AppError);
      assert.equal((err as AppError).code, "BID_WINDOW_TOO_SHORT");
      return true;
    },
  );
});

test("assertCanStartAuction succeeds with minimum client duration (2h -> 1h vendor countdown)", () => {
  const startedAt = new Date("2026-12-01T10:00:00.000Z");
  const pickupAt = "2026-12-01T20:00:00.000Z";
  const { scheduledCloseAt } = assertCanStartAuction({
    startedAt,
    bidDurationHours: MIN_BID_DURATION_HOURS,
    pickupAtIso: pickupAt,
  });
  assert.equal(
    scheduledCloseAt.getTime(),
    startedAt.getTime() + MIN_EFFECTIVE_BID_HOURS * H,
  );
});

test("isAuctionBiddingOpen and isAuctionPastClose", () => {
  const close = new Date("2026-12-01T12:00:00.000Z");
  const base = { status: "LIVE" as const, scheduledCloseAt: close };
  assert.equal(isAuctionBiddingOpen(base, new Date("2026-12-01T11:00:00.000Z")), true);
  assert.equal(isAuctionBiddingOpen(base, new Date("2026-12-01T12:00:00.000Z")), false);
  assert.equal(isAuctionPastClose(base, new Date("2026-12-01T12:00:00.000Z")), true);
});
