import { enforceRouteAccess } from "@/lib/authorization/enforce-route-access";

/**
 * `/bidding` is not a marketing landing page.
 * Guests → login; signed-in users → their portal (verify / onboarding / client / vendor / dashboard).
 */
export default async function HomePage() {
  await enforceRouteAccess("home");
}
