import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getAdminRequirementById,
  listActiveAdminRequirements,
} from "../../src/lib/auction/admin-service";
import { AppError } from "../../src/lib/security/errors";

const databaseUrl = process.env.DATABASE_URL;
const describeWithDb = databaseUrl ? describe : describe.skip;

describeWithDb("admin requirement detail", () => {
  it("returns one row matching the active list entry", async () => {
    const { requirements } = await listActiveAdminRequirements();
    const withAuction = requirements.find((row) => row.auction);
    if (!withAuction) {
      return;
    }

    const { requirement } = await getAdminRequirementById(withAuction.id);
    assert.equal(requirement.id, withAuction.id);
    assert.equal(requirement.auction?.id, withAuction.auction?.id);
    assert.equal(requirement.status, withAuction.status);
  });

  it("404 for unknown requirement id", async () => {
    await assert.rejects(
      () => getAdminRequirementById("nonexistent-requirement-id"),
      (error: unknown) => {
        assert.ok(error instanceof AppError);
        assert.equal(error.statusCode, 404);
        return true;
      },
    );
  });
});
