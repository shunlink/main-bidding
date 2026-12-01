/** Minimal fields used to decide whether demo load seed may upsert to PUBLISHED. */
export type DemoPublishedLoadSeedState = {
  status: string;
  awardedBidId: string | null;
};

/**
 * Returns true when seed may create or update the published demo requirement.
 */
export function shouldUpsertPublishedDemoLoad(
  existing: DemoPublishedLoadSeedState | null,
  options?: { resetDemoLoad?: boolean },
): boolean {
  if (!existing) {
    return true;
  }
  if (existing.awardedBidId) {
    return false;
  }
  if (existing.status === "PUBLISHED") {
    return false;
  }
  if (options?.resetDemoLoad && existing.status === "DRAFT") {
    return true;
  }
  if (existing.status === "DRAFT") {
    return true;
  }
  return false;
}
