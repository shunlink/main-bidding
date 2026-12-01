import type { RequirementLocation } from "./types";

function resolveCityName(location: RequirementLocation): string {
  const city = location.city?.trim();
  if (city) return city;
  const label = location.label.trim();
  if (!label) return "";
  const firstSegment = label.split(",")[0]?.trim();
  return firstSegment || label;
}

/** Display title for loads — built from pickup and drop city names (not user-entered). */
export function deriveRequirementTitle(
  pickup: RequirementLocation,
  destination: RequirementLocation,
): string {
  const origin = resolveCityName(pickup) || "Pickup";
  const dest = resolveCityName(destination) || "Drop";
  const title = `${origin} → ${dest}`;
  return title.length > 120 ? title.slice(0, 120) : title;
}