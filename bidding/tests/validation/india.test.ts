import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isValidGstin,
  isValidMobile,
  isValidPan,
  registrationSchema,
} from "../../src/lib/validation/india";

describe("India identifier validation", () => {
  it("validates PAN format", () => {
    assert.equal(isValidPan("ABCDE1234F"), true);
    assert.equal(isValidPan("ABCDE1234"), false);
  });

  it("validates GSTIN format", () => {
    assert.equal(isValidGstin("27ABCDE1234F1Z5"), true);
    assert.equal(isValidGstin("INVALID"), false);
  });

  it("validates mobile numbers", () => {
    assert.equal(isValidMobile("9876543210"), true);
    assert.equal(isValidMobile("5876543210"), false);
  });

  it("requires a valid GSTIN", () => {
    const withoutGstin = registrationSchema.safeParse({
      fullName: "Test User",
      email: "test@example.com",
      mobile: "9876543210",
      password: "password1",
      passwordConfirm: "password1",
      accountType: "CLIENT",
      companyName: "Acme Logistics",
      pan: "ABCDE1234F",
      gstin: "",
    });
    assert.equal(withoutGstin.success, false);

    const withGstin = registrationSchema.safeParse({
      fullName: "Test User",
      email: "test@example.com",
      mobile: "9876543210",
      password: "password1",
      passwordConfirm: "password1",
      accountType: "CLIENT",
      companyName: "Acme Logistics",
      pan: "ABCDE1234F",
      gstin: "27ABCDE1234F1Z5",
    });
    assert.equal(withGstin.success, true);
  });
});
