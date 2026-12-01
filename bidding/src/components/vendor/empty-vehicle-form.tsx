"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import {
  OnboardingLoadCreationGate,
  useOnboardingVerifiedForLoads,
} from "@/components/onboarding/onboarding-load-creation-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import { submitEmptyVehiclePosting } from "@/features/vendor/api";

type EmptyVehicleFormProps = {
  companyId: string;
};

export function EmptyVehicleForm({ companyId }: EmptyVehicleFormProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    loading: onboardingLoading,
    verified: onboardingVerified,
    error: onboardingError,
  } = useOnboardingVerifiedForLoads(companyId, "VENDOR");

  if (onboardingLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
      </div>
    );
  }

  if (onboardingError) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
        {onboardingError}
      </p>
    );
  }

  if (!onboardingVerified) {
    return (
      <OnboardingLoadCreationGate
        companyId={companyId}
        kind="VENDOR"
        message="Please complete your onboarding profile and wait for Admin verification before posting available trucks."
      />
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const preferredDestination = String(data.get("preferredDestination") ?? "").trim();

    setBusy(true);
    setError(null);

    const result = await submitEmptyVehiclePosting({
      vendorCompanyId: companyId,
      currentLocation: String(data.get("currentLocation") ?? ""),
      preferredDestination: preferredDestination || undefined,
      vehicleType: String(data.get("vehicleType") ?? ""),
      availableDate: new Date(String(data.get("availableDate") ?? "")).toISOString(),
    });

    setBusy(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    form.reset();
    router.push("/vendor/requirements");
    router.refresh();
  }

  return (
    <form className="mx-auto max-w-xl space-y-5" onSubmit={onSubmit}>
      <div className="space-y-2">
        <Label htmlFor="currentLocation">Current location</Label>
        <Input
          id="currentLocation"
          name="currentLocation"
          required
          maxLength={200}
          placeholder="City, state or landmark"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="preferredDestination">Preferred destination (optional)</Label>
        <Input
          id="preferredDestination"
          name="preferredDestination"
          maxLength={200}
          placeholder="Where would you like to head next?"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="vehicleType">Vehicle type</Label>
        <select
          id="vehicleType"
          name="vehicleType"
          required
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          defaultValue=""
        >
          <option value="" disabled>Select vehicle type</option>
          {VEHICLE_TYPES.map((type) => (
            <option key={type} value={type}>
              {VEHICLE_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="availableDate">Available from</Label>
        <Input id="availableDate" name="availableDate" type="datetime-local" required />
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {busy ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Publishing…
          </>
        ) : (
          "Publish to live feed"
        )}
      </Button>
    </form>
  );
}
