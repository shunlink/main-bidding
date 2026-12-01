import assert from "node:assert/strict";
import test from "node:test";
import { mapResendDeliveryStatus, normalizeReplySubject, parseMailboxAddress, readableEmailBody, resendDeliveryError } from "../db/resend-helpers.mjs";

test("maps Resend delivery events to employee-visible states", () => {
  assert.equal(mapResendDeliveryStatus("email.sent"), "Sent");
  assert.equal(mapResendDeliveryStatus("email.delivered"), "Delivered");
  assert.equal(mapResendDeliveryStatus("email.bounced"), "Bounced");
  assert.equal(resendDeliveryError({ type: "email.failed", data: { failed: { reason: "domain not verified" } } }), "domain not verified");
});

test("normalizes external sender addresses and reply subjects", () => {
  assert.deepEqual(parseMailboxAddress('"Priya Menon" <PRIYA@example.com>'), { name: "Priya Menon", email: "priya@example.com" });
  assert.deepEqual(parseMailboxAddress("plain@example.com"), { name: "plain", email: "plain@example.com" });
  assert.equal(normalizeReplySubject("Placement update"), "Re: Placement update");
  assert.equal(normalizeReplySubject("Re: Placement update"), "Re: Placement update");
});

test("uses plain text first and safely reduces HTML when text is absent", () => {
  assert.equal(readableEmailBody("  Hello team  ", "<b>ignored</b>"), "Hello team");
  assert.equal(readableEmailBody(null, "<style>x{}</style><p>Hello &amp; welcome</p><script>bad()</script>"), "Hello & welcome");
});
