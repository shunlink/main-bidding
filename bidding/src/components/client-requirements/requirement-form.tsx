"use client";

import { ArrowLeft, ArrowRight, Check, Loader2, MapPin, Navigation, Package, Wallet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { EMPTY_FORM_VALUES } from "@/features/client-requirements/constants";
import { deriveRequirementTitle } from "@/features/client-requirements/derive-requirement-title";
import {
  validateRequirementForm,
  validateRequirementFormStep,
  type RequirementFormFieldErrors,
} from "@/features/client-requirements/validation";
import type { RequirementFormValues } from "@/features/client-requirements/types";
import { VEHICLE_TYPES } from "@/features/client-requirements/types";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { MIN_BID_DURATION_HOURS } from "@/lib/auction/auction-close-schedule";
import { formatDateTime, formatInr } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ClientOnlyNotice } from "./client-only-notice";
import { FormField, fieldControlClass } from "./form-field";

export type RequirementFormSubmitPhase =
  | "idle"
  | "submitting"
  | "success"
  | "error";

type RequirementFormProps = {
  mode: "create" | "edit";
  initialValues?: RequirementFormValues;
  onSubmit?: (values: RequirementFormValues) => Promise<unknown>;
  submitPhase?: RequirementFormSubmitPhase;
  serverError?: string | null;
  disabled?: boolean;
};

const STEPS = [
  { key: "route", label: "Route & schedule", icon: MapPin },
  { key: "cargo", label: "Cargo & vehicle", icon: Package },
  { key: "budget", label: "Budget & review", icon: Wallet },
] as const;

function stepHasErrors(step: number, errors: RequirementFormFieldErrors): boolean {
  if (step === 0) {
    return Boolean(errors.pickup || errors.destination || errors.timing);
  }
  if (step === 1) {
    return Boolean(
      errors.materialDescription || errors.quantity || errors.quantityUnit || errors.vehicleType || errors.vehicleRequirements,
    );
  }
  return Boolean(errors.clientBudgetInr || errors.additionalInstructions || errors.form);
}

export function RequirementForm({
  mode,
  initialValues = EMPTY_FORM_VALUES,
  onSubmit,
  submitPhase = "idle",
  serverError = null,
  disabled = false,
}: RequirementFormProps) {
  const [values, setValues] = useState<RequirementFormValues>(initialValues);
  const [errors, setErrors] = useState<RequirementFormFieldErrors>({});
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [integrationNotice, setIntegrationNotice] = useState<string | null>(null);
  /** Prevents the same click from landing on "Save" after the footer swaps Continue → Submit. */
  const blockFinalizeUntil = useRef(0);

  const update = <K extends keyof RequirementFormValues>(
    key: K,
    value: RequirementFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const handleNext = () => {
    const validation = validateRequirementFormStep(step, values);
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    blockFinalizeUntil.current = Date.now() + 400;
    goTo(step + 1);
  };

  const finalizeDraft = async () => {
    if (Date.now() < blockFinalizeUntil.current) {
      return;
    }
    setIntegrationNotice(null);

    const validation = validateRequirementForm(values);
    if (!validation.success) {
      setErrors(validation.errors);
      const firstBad = STEPS.findIndex((_, idx) => stepHasErrors(idx, validation.errors));
      if (firstBad >= 0) goTo(firstBad);
      return;
    }
    setErrors({});

    if (!onSubmit) {
      setIntegrationNotice("Preview mode — saving is not connected.");
      return;
    }

    await onSubmit(validation.data);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      handleNext();
      return;
    }
    await finalizeDraft();
  };

  const isSubmitting = submitPhase === "submitting";
  const formDisabled = disabled || isSubmitting;

  return (
    <form className="flex min-h-full flex-col" onSubmit={handleSubmit} noValidate>
      <ol className="mb-8 grid grid-cols-3 gap-2">
        {STEPS.map((item, idx) => {
          const done = idx < step;
          const active = idx === step;
          const Icon = item.icon;
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => (idx < step ? goTo(idx) : undefined)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                  active
                    ? "border-brand/40 bg-brand/5 shadow-sm"
                    : done
                      ? "border-border bg-card hover:border-brand/30"
                      : "border-dashed border-border opacity-70",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold transition",
                    active || done ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Step {idx + 1}
                  </span>
                  <span className="block truncate text-xs font-semibold">{item.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="relative flex-1">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: 24 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 * direction }}
            transition={{ duration: 0.22 }}
            className="space-y-6"
          >
            {step === 0 ? (
              <>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  Requirement creation
                </h3>
                <p className="text-sm text-muted-foreground">
                  Enter pickup and drop details, then schedule.
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  <LocationFields
                    title="Pickup"
                    icon={<Navigation className="size-3.5" />}
                    prefix="pickup"
                    location={values.pickup}
                    errors={errors.pickup}
                    disabled={formDisabled}
                    onChange={(pickup) => update("pickup", pickup)}
                  />
                  <LocationFields
                    title="Drop"
                    icon={<MapPin className="size-3.5" />}
                    prefix="destination"
                    location={values.destination}
                    errors={errors.destination}
                    disabled={formDisabled}
                    onChange={(destination) => update("destination", destination)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Pickup date & time" htmlFor="pickup-at" required error={errors.timing?.pickupAt}>
                    <input
                      id="pickup-at"
                      type="datetime-local"
                      className={fieldControlClass}
                      value={toLocalInputValue(values.timing.pickupAt)}
                      disabled={formDisabled}
                      onChange={(event) =>
                        update("timing", { ...values.timing, pickupAt: fromLocalInputValue(event.target.value) })
                      }
                    />
                  </FormField>
                  <FormField label="Deliver by (optional)" htmlFor="delivery-by" error={errors.timing?.deliveryBy}>
                    <input
                      id="delivery-by"
                      type="datetime-local"
                      className={fieldControlClass}
                      value={toLocalInputValue(values.timing.deliveryBy ?? "")}
                      disabled={formDisabled}
                      onChange={(event) =>
                        update("timing", {
                          ...values.timing,
                          deliveryBy: event.target.value ? fromLocalInputValue(event.target.value) : undefined,
                        })
                      }
                    />
                  </FormField>
                  <FormField
                    label="Bid window (hours after auction starts)"
                    htmlFor="bid-duration-hours"
                    required
                    error={errors.timing?.bidDurationHours}
                    hint={`Minimum ${MIN_BID_DURATION_HOURS} hours. Bidding always ends at least 1 hour before pickup.`}
                  >
                    <input
                      id="bid-duration-hours"
                      type="number"
                      min={MIN_BID_DURATION_HOURS}
                      step={1}
                      className={fieldControlClass}
                      value={values.timing.bidDurationHours}
                      disabled={formDisabled}
                      onChange={(event) =>
                        update("timing", {
                          ...values.timing,
                          bidDurationHours: Number(event.target.value),
                        })
                      }
                    />
                  </FormField>
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <FormField label="Material" htmlFor="material" required error={errors.materialDescription} hint="What is being moved, packaging and any handling notes.">
                  <textarea
                    id="material"
                    rows={3}
                    className={fieldControlClass}
                    value={values.materialDescription}
                    disabled={formDisabled}
                    onChange={(event) => update("materialDescription", event.target.value)}
                  />
                </FormField>
                <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
                  <FormField label="Quantity" htmlFor="quantity" required error={errors.quantity as string | undefined}>
                    <div className="flex">
                      <input
                        id="quantity"
                        type="number"
                        min={0}
                        step="any"
                        className={cn(fieldControlClass, "rounded-r-none")}
                        value={values.quantity}
                        disabled={formDisabled}
                        onChange={(event) => update("quantity", Number(event.target.value))}
                      />
                      <select
                        id="quantity-unit"
                        aria-label="Unit"
                        className={cn(fieldControlClass, "w-32 rounded-l-none border-l-0")}
                        value={values.quantityUnit}
                        disabled={formDisabled}
                        onChange={(event) =>
                          update("quantityUnit", event.target.value as RequirementFormValues["quantityUnit"])
                        }
                      >
                        <option value="MT">Tonnes</option>
                        <option value="UNITS">Units</option>
                        <option value="TRIPS">Trips</option>
                      </select>
                    </div>
                  </FormField>
                </div>
                <FormField label="Vehicle type" required>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {VEHICLE_TYPES.map((type) => {
                      const active = values.vehicleType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          disabled={formDisabled}
                          onClick={() => update("vehicleType", type)}
                          aria-pressed={active}
                          className={cn(
                            "rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition",
                            active
                              ? "border-brand bg-brand/10 text-foreground ring-2 ring-brand/20"
                              : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
                          )}
                        >
                          {VEHICLE_TYPE_LABELS[type]}
                        </button>
                      );
                    })}
                  </div>
                </FormField>
                <FormField label="Vehicle requirements" htmlFor="vehicle-reqs" hint="Axle count, body length, tarpaulin, GPS…" error={errors.vehicleRequirements}>
                  <textarea
                    id="vehicle-reqs"
                    rows={2}
                    className={fieldControlClass}
                    value={values.vehicleRequirements}
                    disabled={formDisabled}
                    onChange={(event) => update("vehicleRequirements", event.target.value)}
                  />
                </FormField>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div className="space-y-3">
                  <FormField label="Target budget (required)" htmlFor="client-budget" error={errors.clientBudgetInr as string | undefined}>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">₹</span>
                      <input
                        id="client-budget"
                        inputMode="decimal"
                        className={cn(fieldControlClass, "pl-8 font-mono")}
                        placeholder="75000"
                        value={values.clientBudgetInr ?? ""}
                        disabled={formDisabled}
                        onChange={(event) => update("clientBudgetInr", event.target.value)}
                      />
                    </div>
                  </FormField>
                  <ClientOnlyNotice>Your budget helps you evaluate offers and is never shown to carriers.</ClientOnlyNotice>
                </div>
                <FormField label="Instructions for carriers" htmlFor="instructions" error={errors.additionalInstructions}>
                  <textarea
                    id="instructions"
                    rows={3}
                    className={fieldControlClass}
                    value={values.additionalInstructions}
                    disabled={formDisabled}
                    onChange={(event) => update("additionalInstructions", event.target.value)}
                  />
                </FormField>
                <div className="rounded-xl border border-border bg-surface p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Summary</p>
                  <p className="mt-2 font-semibold">
                    {deriveRequirementTitle(values.pickup, values.destination)}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <Summary label="Lane" value={`${values.pickup.city || values.pickup.label || "—"} → ${values.destination.city || values.destination.label || "—"}`} />
                    <Summary label="Pickup" value={formatDateTime(values.timing.pickupAt)} />
                    <Summary
                      label="Bid window"
                      value={`Up to ${values.timing.bidDurationHours}h after admin starts (closes 1h before pickup if sooner)`}
                    />
                    <Summary label="Load" value={`${values.quantity} ${values.quantityUnit} · ${VEHICLE_TYPE_LABELS[values.vehicleType]}`} />
                    <Summary label="Budget" value={values.clientBudgetInr ? formatInr(values.clientBudgetInr) : "Not set"} />
                  </dl>
                </div>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {integrationNotice ? (
        <p className="mt-4 text-sm text-warning" role="status">{integrationNotice}</p>
      ) : null}
      {serverError || errors.form ? (
        <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {serverError ?? errors.form}
        </p>
      ) : null}

      <div className="sticky bottom-0 -mx-6 -mb-6 mt-8 flex items-center justify-between gap-3 border-t border-border bg-background/95 px-6 py-4 backdrop-blur">
        <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || formDisabled}>
          <ArrowLeft /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleNext}
            disabled={formDisabled}
          >
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button
            type="button"
            variant="brand"
            disabled={formDisabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => void finalizeDraft()}
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Check />}
            {mode === "create" ? "Save as draft" : "Save changes"}
          </Button>
        )}
      </div>
    </form>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="truncate font-medium">{value}</dd>
    </div>
  );
}

function LocationFields({
  title,
  icon,
  prefix,
  location,
  errors,
  disabled,
  onChange,
}: {
  title: string;
  icon: ReactNode;
  prefix: string;
  location: RequirementFormValues["pickup"];
  errors?: RequirementFormFieldErrors["pickup"];
  disabled: boolean;
  onChange: (location: RequirementFormValues["pickup"]) => void;
}) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <legend className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-brand">
        {icon} {title}
      </legend>
      <FormField label="PIN code" htmlFor={`${prefix}-pin`} error={errors?.pincode}>
        <input
          id={`${prefix}-pin`}
          className={cn(fieldControlClass, "font-mono")}
          inputMode="numeric"
          maxLength={6}
          value={location.pincode ?? ""}
          disabled={disabled}
          onChange={(event) => onChange({ ...location, pincode: event.target.value })}
        />
      </FormField>
      <FormField label="Site / address" htmlFor={`${prefix}-label`} required error={errors?.label}>
        <input
          id={`${prefix}-label`}
          className={fieldControlClass}
          value={location.label}
          disabled={disabled}
          onChange={(event) => onChange({ ...location, label: event.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="City" htmlFor={`${prefix}-city`}>
          <input
            id={`${prefix}-city`}
            className={fieldControlClass}
            value={location.city ?? ""}
            disabled={disabled}
            onChange={(event) => onChange({ ...location, city: event.target.value })}
          />
        </FormField>
        <FormField label="State" htmlFor={`${prefix}-state`}>
          <input
            id={`${prefix}-state`}
            className={fieldControlClass}
            value={location.state ?? ""}
            disabled={disabled}
            onChange={(event) => onChange({ ...location, state: event.target.value })}
          />
        </FormField>
      </div>
    </fieldset>
  );
}

function toLocalInputValue(iso: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromLocalInputValue(local: string) {
  if (!local) return "";
  const date = new Date(local);
  if (Number.isNaN(date.getTime())) return local;
  return date.toISOString();
}
