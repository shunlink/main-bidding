import { BiddingAppShell } from "@/components/layout/bidding-app-shell";
import { OnboardingWorkspace } from "@/components/onboarding/onboarding-workspace";

export default async function OnboardingPage() {
  return (
    <BiddingAppShell
      route="onboarding"
      pathname="/onboarding"
      title="Company onboarding"
      description="Verify your business, upload KYC and submit for ShunLink review."
    >
      <OnboardingWorkspace />
    </BiddingAppShell>
  );
}
