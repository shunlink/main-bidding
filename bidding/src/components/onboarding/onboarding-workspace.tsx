"use client";

import {
  Building2,
  Check,
  CheckCircle2,
  FileCheck2,
  FileUp,
  Loader2,
  Send,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { patchJson, postJson } from "@/components/auth/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill, humanizeStatus, toneForStatus } from "@/components/ui/status-pill";
import { withBasePath } from "@/lib/env";
import { cn } from "@/lib/utils";

type OnboardingProfile = {
  legalName: string;
  tradeName: string;
  pan: string;
  isGstRegistered: boolean;
  gstin: string;
  contactEmail: string;
  contactPhone: string;
  registeredAddress: string;
  city: string;
  state: string;
  pincode: string;
  bankAccountHolder: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankBranch: string;
  bankUpiId: string;
};

type MembershipStatus = {
  companyId: string;
  kind: "CLIENT" | "VENDOR";
  companyStatus?: string;
  application: {
    id: string;
    status: string;
    adminMessage: string | null;
    rejectionReason: string | null;
  } | null;
  documents?: { id: string; documentType: string }[];
  vehicles?: { id: string; registration: string }[];
  drivers?: { id: string; fullName: string }[];
  profile?: OnboardingProfile;
};

type StepKey = "profile" | "documents" | "fleet" | "submit";

const DOCUMENT_TYPES = [
  { value: "PAN", label: "PAN card" },
  { value: "GST_CERTIFICATE", label: "GST certificate" },
  { value: "BANK_PROOF", label: "Bank proof" },
  { value: "INCORPORATION", label: "Incorporation" },
  { value: "OTHER", label: "Other" },
] as const;

const COPY = {
  CLIENT: {
    heading: "Set up your shipper account",
    sub: "Verify your business once and start publishing loads to verified carriers.",
    profile: "Business profile",
  },
  VENDOR: {
    heading: "Get your fleet verified",
    sub: "Verified carriers see more loads and win more awards. Takes about ten minutes.",
    profile: "Transport company profile",
  },
} as const;

export function OnboardingWorkspace() {
  const [memberships, setMemberships] = useState<MembershipStatus[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [selectedKind, setSelectedKind] = useState<"CLIENT" | "VENDOR">("CLIENT");
  const [step, setStep] = useState<StepKey>("profile");
  const [profileSaved, setProfileSaved] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [uploadedDocTypesLocal, setUploadedDocTypesLocal] = useState<Set<string>>(() => new Set());
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch(withBasePath("/api/onboarding/status"), {
      cache: "no-store",
    });
    const payload = (await response.json()) as {
      memberships?: MembershipStatus[];
      error?: { message?: string };
    };
    setLoaded(true);
    if (!response.ok) {
      setError(payload.error?.message ?? "Could not load onboarding status");
      return;
    }
    const rows = payload.memberships ?? [];
    setMemberships(rows);
    setSelectedCompanyId((current) => {
      if (current && rows.some((row) => row.companyId === current)) return current;
      if (rows[0]) setSelectedKind(rows[0].kind);
      return rows[0]?.companyId ?? "";
    });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = memberships.find((m) => m.companyId === selectedCompanyId);
  const copy = COPY[selectedKind];
  const isVendor = selectedKind === "VENDOR";
  const appStatus = current?.application?.status ?? "DRAFT";
  const locked = ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(appStatus);

  const uploadedTypes = useMemo(
    () => new Set((current?.documents ?? []).map((doc) => doc.documentType)),
    [current?.documents],
  );
  const uploadedTypesForUi = useMemo(() => {
    const merged = new Set(uploadedTypes);
    uploadedDocTypesLocal.forEach((type) => merged.add(type));
    return merged;
  }, [uploadedTypes, uploadedDocTypesLocal]);

  useEffect(() => {
    setUploadedDocTypesLocal(new Set());
  }, [current?.documents, selectedCompanyId]);
  const requiredDocs = isVendor
    ? ["PAN", "GST_CERTIFICATE", "BANK_PROOF", "INCORPORATION"]
    : ["PAN", "GST_CERTIFICATE", "BANK_PROOF"];
  const docsDone = requiredDocs.every((type) => uploadedTypes.has(type));
  const fleetDone = (current?.vehicles?.length ?? 0) > 0 && (current?.drivers?.length ?? 0) > 0;
  const profileDefaults = current?.profile;

  const steps: { key: StepKey; label: string; hint: string; icon: typeof Building2; done: boolean }[] = [
    { key: "profile", label: copy.profile, hint: "Legal name, PAN, address", icon: Building2, done: profileSaved || locked },
    { key: "documents", label: "KYC documents", hint: `${requiredDocs.filter((t) => uploadedTypes.has(t)).length}/${requiredDocs.length} required uploaded`, icon: FileCheck2, done: docsDone },
    ...(isVendor
      ? [{ key: "fleet" as const, label: "Fleet details", hint: `${current?.vehicles?.length ?? 0} trucks · ${current?.drivers?.length ?? 0} drivers`, icon: Truck, done: fleetDone }]
      : []),
    { key: "submit", label: "Review & submit", hint: humanizeStatus(appStatus), icon: Send, done: locked },
  ];
  const completed = steps.filter((s) => s.done).length;

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const profile = {
      legalName: form.get("legalName"),
      tradeName: form.get("tradeName"),
      pan: form.get("pan"),
      isGstRegistered: true,
      gstin: form.get("gstin"),
      contactEmail: form.get("contactEmail"),
      contactPhone: form.get("contactPhone"),
      registeredAddress: form.get("registeredAddress"),
      city: form.get("city"),
      state: form.get("state"),
      pincode: form.get("pincode"),
      bankAccountHolder: form.get("bankAccountHolder"),
      bankName: form.get("bankName"),
      bankAccountNumber: form.get("bankAccountNumber"),
      bankIfsc: form.get("bankIfsc"),
      bankBranch: form.get("bankBranch"),
      bankUpiId: form.get("bankUpiId"),
    };
    const result = await patchJson(`/api/onboarding/${selectedCompanyId}/profile`, { kind: selectedKind, profile });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setProfileSaved(true);
    setMessage("Profile saved");
    setStep("documents");
    void load();
  }

  async function uploadDocumentFile(documentType: string, file: File) {
    setUploadingDocType(documentType);
    setError("");
    const form = new FormData();
    form.append("documentType", documentType);
    form.append("file", file);
    const response = await fetch(withBasePath(`/api/onboarding/${selectedCompanyId}/documents`), {
      method: "POST",
      body: form,
      credentials: "include",
    });
    setUploadingDocType(null);
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message?: string } };
      setError(payload.error?.message ?? "Upload failed");
      return;
    }
    setUploadedDocTypesLocal((prev) => new Set(prev).add(documentType));
    setMessage("Document uploaded");
    void load();
  }

  async function submitApplication() {
    setLoading(true);
    setError("");
    const result = await postJson(`/api/onboarding/${selectedCompanyId}/submit`, { kind: selectedKind });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setMessage("Application submitted — ShunLink will review it shortly.");
    void load();
  }

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(""), 3500);
    return () => window.clearTimeout(id);
  }, [message]);

  if (!loaded) {
    return (
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="h-96 animate-pulse rounded-2xl bg-muted" />
        <div className="h-[520px] animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  return (
    <div className={cn(isVendor ? "persona-vendor" : "persona-client", "mx-auto max-w-6xl text-foreground")}>
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Step rail */}
        <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5">
            <div aria-hidden className="absolute -right-10 -top-10 size-32 rounded-full bg-brand/20 blur-2xl" />
            {memberships.length > 1 ? (
              <select
                aria-label="Company"
                className="relative mb-4 h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-medium"
                value={selectedCompanyId}
                onChange={(event) => {
                  const next = memberships.find((m) => m.companyId === event.target.value);
                  setSelectedCompanyId(event.target.value);
                  if (next) setSelectedKind(next.kind);
                  setStep("profile");
                }}
              >
                {memberships.map((membership) => (
                  <option key={membership.companyId} value={membership.companyId}>
                    {membership.kind === "VENDOR" ? "Carrier" : "Shipper"} · {membership.companyId.slice(0, 12)}
                  </option>
                ))}
              </select>
            ) : null}
            <p className="relative text-xs font-semibold uppercase tracking-[0.16em] text-brand">
              {isVendor ? "Carrier onboarding" : "Shipper onboarding"}
            </p>
            <p className="relative mt-1 text-lg font-semibold leading-snug">{copy.heading}</p>
            <div className="relative mt-4 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full bg-[linear-gradient(90deg,var(--brand),var(--brand-2))]"
                  initial={false}
                  animate={{ width: `${(completed / steps.length) * 100}%` }}
                />
              </div>
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {completed}/{steps.length}
              </span>
            </div>
          </div>

          <ol className="space-y-1.5">
            {steps.map((item, idx) => {
              const active = item.key === step;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setStep(item.key)}
                    className={cn(
                      "relative flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition",
                      active ? "border-brand/40 bg-card shadow-sm" : "border-transparent hover:bg-card/60",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold",
                        item.done ? "bg-success/15 text-success" : active ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {item.done ? <Check className="size-4" /> : idx + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.label}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Step content */}
        <section className="min-w-0 rounded-2xl border border-border bg-card">
          {current?.application && current.application.status !== "DRAFT" ? (
            <div className="flex flex-wrap items-center gap-3 border-b border-border px-6 py-3 text-sm">
              <StatusPill tone={toneForStatus(current.application.status)}>{humanizeStatus(current.application.status)}</StatusPill>
              {current.application.adminMessage || current.application.rejectionReason ? (
                <span className="text-muted-foreground">
                  {current.application.adminMessage ?? current.application.rejectionReason}
                </span>
              ) : null}
            </div>
          ) : null}

          <AnimatePresence>
            {message || error ? (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden px-6 pt-5">
                <p
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm",
                    error ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-success/30 bg-success/10 text-success",
                  )}
                  role={error ? "alert" : "status"}
                >
                  {error || message}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${step}-${selectedCompanyId}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="p-6"
            >
              {step === "profile" ? (
                <StepFrame title={copy.profile} sub={copy.sub}>
                  <form
                    key={`${selectedCompanyId}-${profileDefaults?.legalName ?? "new"}`}
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={saveProfile}
                  >
                    <Input label="Legal name" name="legalName" required className="md:col-span-2" placeholder="As per PAN" disabled={locked} defaultValue={profileDefaults?.legalName} />
                    <Input label="Trade name" name="tradeName" placeholder="Brand name (optional)" disabled={locked} defaultValue={profileDefaults?.tradeName} />
                    <Input label="Company PAN" name="pan" required className="font-mono uppercase" disabled={locked} defaultValue={profileDefaults?.pan} />
                    <Input label="GSTIN" name="gstin" required className="font-mono uppercase md:col-span-2" placeholder="15-character GSTIN" disabled={locked} defaultValue={profileDefaults?.gstin} />
                    <Input label="Contact email" name="contactEmail" type="email" required disabled={locked} defaultValue={profileDefaults?.contactEmail} />
                    <Input label="Contact phone" name="contactPhone" required disabled={locked} defaultValue={profileDefaults?.contactPhone} />
                    <Input label="Registered address" name="registeredAddress" required className="md:col-span-2" disabled={locked} defaultValue={profileDefaults?.registeredAddress} />
                    <Input label="City" name="city" required disabled={locked} defaultValue={profileDefaults?.city} />
                    <Input label="State" name="state" required disabled={locked} defaultValue={profileDefaults?.state} />
                    <Input label="PIN code" name="pincode" required maxLength={6} className="font-mono" disabled={locked} defaultValue={profileDefaults?.pincode} />

                    <div className="md:col-span-2 mt-2 border-t border-border pt-4">
                      <p className="text-sm font-semibold">Bank details</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {isVendor
                          ? "Required for carrier payouts. Account holder name must match your bank records."
                          : "Optional — add now if you want payouts or refunds credited to your account."}
                      </p>
                    </div>
                    <Input
                      label={isVendor ? "Account holder name *" : "Account holder name"}
                      name="bankAccountHolder"
                      required={isVendor}
                      disabled={locked}
                      defaultValue={profileDefaults?.bankAccountHolder}
                      className="md:col-span-2"
                    />
                    <Input
                      label={isVendor ? "Bank name *" : "Bank name"}
                      name="bankName"
                      required={isVendor}
                      disabled={locked}
                      defaultValue={profileDefaults?.bankName}
                    />
                    <Input
                      label={isVendor ? "Account number *" : "Account number"}
                      name="bankAccountNumber"
                      required={isVendor}
                      inputMode="numeric"
                      className="font-mono"
                      disabled={locked}
                      defaultValue={profileDefaults?.bankAccountNumber}
                    />
                    <Input
                      label={isVendor ? "IFSC code *" : "IFSC code"}
                      name="bankIfsc"
                      required={isVendor}
                      className="font-mono uppercase"
                      disabled={locked}
                      defaultValue={profileDefaults?.bankIfsc}
                    />
                    <Input
                      label="Branch"
                      name="bankBranch"
                      disabled={locked}
                      defaultValue={profileDefaults?.bankBranch}
                    />
                    <Input
                      label="UPI ID"
                      name="bankUpiId"
                      disabled={locked}
                      defaultValue={profileDefaults?.bankUpiId}
                    />

                    <div className="flex items-end justify-end md:col-span-2">
                      <Button type="submit" variant="brand" disabled={loading || locked}>
                        {loading ? <Loader2 className="animate-spin" /> : <Check />} Save & continue
                      </Button>
                    </div>
                  </form>
                </StepFrame>
              ) : null}

              {step === "documents" ? (
                <StepFrame title="KYC documents" sub="PDF, JPG or PNG up to 5 MB. Documents are stored privately and only reviewed by ShunLink.">
                  <KycDocumentUploadGrid
                    documents={DOCUMENT_TYPES.filter((doc) => doc.value !== "OTHER")}
                    requiredDocs={requiredDocs}
                    uploadedTypes={uploadedTypesForUi}
                    locked={locked}
                    uploadingDocType={uploadingDocType}
                    onUpload={uploadDocumentFile}
                  />
                  <div className="mt-6 flex justify-end">
                    <Button variant="outline" onClick={() => setStep(isVendor ? "fleet" : "submit")}>Continue</Button>
                  </div>
                </StepFrame>
              ) : null}

              {step === "fleet" && isVendor ? (
                <StepFrame title="Fleet details" sub="Add at least one truck and one driver. You can add the rest of your fleet later from the Fleet page.">
                  <VendorFleetForm
                    companyId={selectedCompanyId}
                    loading={loading}
                    disabled={locked}
                    setLoading={setLoading}
                    setError={setError}
                    onSaved={() => {
                      setMessage("Fleet details saved");
                      setStep("submit");
                      void load();
                    }}
                  />
                  {(current?.vehicles?.length ?? 0) > 0 ? (
                    <p className="mt-4 text-xs text-muted-foreground">
                      On file: {current?.vehicles?.map((v) => v.registration).join(", ")}
                    </p>
                  ) : null}
                </StepFrame>
              ) : null}

              {step === "submit" ? (
                <StepFrame title="Review & submit" sub="ShunLink reviews every application to keep the marketplace trusted.">
                  <ul className="space-y-2">
                    {steps
                      .filter((s) => s.key !== "submit")
                      .map((s) => (
                        <li key={s.key} className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm">
                          <span className="flex items-center gap-2.5">
                            <s.icon className="size-4 text-brand" /> {s.label}
                          </span>
                          {s.done ? (
                            <StatusPill tone="success">Done</StatusPill>
                          ) : (
                            <button type="button" className="text-xs font-semibold text-brand" onClick={() => setStep(s.key)}>
                              Complete →
                            </button>
                          )}
                        </li>
                      ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand/25 bg-brand/5 p-5">
                    <span className="flex items-start gap-3 text-sm">
                      <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" />
                      <span>
                        <span className="block font-semibold">{locked ? "Application received" : "Ready when you are"}</span>
                        <span className="text-muted-foreground">
                          {locked ? "We'll notify you once the review is complete." : "You can't edit details while the application is under review."}
                        </span>
                      </span>
                    </span>
                    <Button variant="brand" disabled={loading || locked} onClick={() => void submitApplication()}>
                      {loading ? <Loader2 className="animate-spin" /> : <Send />} Submit for review
                    </Button>
                  </div>
                </StepFrame>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}

function StepFrame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function VendorFleetForm({
  companyId,
  loading,
  disabled,
  setLoading,
  setError,
  onSaved,
}: {
  companyId: string;
  loading: boolean;
  disabled: boolean;
  setLoading: (value: boolean) => void;
  setError: (value: string) => void;
  onSaved: () => void;
}) {
  async function saveFleet(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const vehicles = [{ registration: form.get("registration"), vehicleType: form.get("vehicleType") }];
    const drivers = [{ fullName: form.get("driverName"), phone: form.get("driverPhone"), licenseNo: form.get("licenseNo") }];
    const response = await fetch(withBasePath(`/api/onboarding/${companyId}/fleet`), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ vehicles, drivers }),
    });
    setLoading(false);
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message?: string } };
      setError(payload.error?.message ?? "Could not save fleet");
      return;
    }
    onSaved();
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={saveFleet}>
      <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <legend className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-brand">
          <Truck className="size-3.5" /> Truck
        </legend>
        <Input label="Registration" name="registration" required placeholder="MH12AB1234" className="font-mono uppercase" disabled={disabled} />
        <Input label="Body type" name="vehicleType" placeholder="Open body / Container…" disabled={disabled} />
      </fieldset>
      <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-brand">Driver</legend>
        <Input label="Full name" name="driverName" required disabled={disabled} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Phone" name="driverPhone" disabled={disabled} />
          <Input label="Licence no." name="licenseNo" className="font-mono" disabled={disabled} />
        </div>
      </fieldset>
      <div className="flex justify-end md:col-span-2">
        <Button type="submit" variant="brand" disabled={loading || disabled}>
          {loading ? <Loader2 className="animate-spin" /> : <Check />} Save fleet & continue
        </Button>
      </div>
    </form>
  );
}

/** Upload-complete state uses real green; persona themes map --success to brand gold. */
const KYC_UPLOADED_CARD = "border-emerald-500/40 bg-emerald-500/10";
const KYC_PENDING_CARD = "border-warning/30 bg-warning/5";
const KYC_UPLOADED_TICK = "text-emerald-600";
const KYC_UPLOADED_STATUS = "text-emerald-700";

function KycDocumentUploadGrid({
  documents,
  requiredDocs,
  uploadedTypes,
  locked,
  uploadingDocType,
  onUpload,
}: {
  documents: { value: string; label: string }[];
  requiredDocs: string[];
  uploadedTypes: Set<string>;
  locked: boolean;
  uploadingDocType: string | null;
  onUpload: (documentType: string, file: File) => Promise<void>;
}) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {documents.map((doc) => (
        <KycDocumentCard
          key={doc.value}
          doc={doc}
          required={requiredDocs.includes(doc.value)}
          uploaded={uploadedTypes.has(doc.value)}
          locked={locked}
          uploading={uploadingDocType === doc.value}
          onUpload={onUpload}
        />
      ))}
    </ul>
  );
}

function KycDocumentCard({
  doc,
  required,
  uploaded,
  locked,
  uploading,
  onUpload,
}: {
  doc: { value: string; label: string };
  required: boolean;
  uploaded: boolean;
  locked: boolean;
  uploading: boolean;
  onUpload: (documentType: string, file: File) => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputId = `kyc-doc-${doc.value}`;

  return (
    <li
      className={cn(
        "rounded-xl border px-4 py-3 text-sm transition-colors duration-200",
        uploaded ? KYC_UPLOADED_CARD : KYC_PENDING_CARD,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2.5 font-medium">
          <CheckCircle2
            className={cn("size-4 shrink-0", uploaded ? KYC_UPLOADED_TICK : "text-warning")}
            aria-hidden
          />
          <span className="truncate">{doc.label}</span>
        </span>
        <span
          className={cn(
            "shrink-0 text-[11px] font-medium",
            uploaded ? KYC_UPLOADED_STATUS : "text-warning",
          )}
        >
          {uploaded ? "Uploaded" : required ? "Required" : "If applicable"}
        </span>
      </div>

      <div className="relative z-[1] mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="sr-only"
          disabled={locked || uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void onUpload(doc.value, file);
          }}
        />
        <Button
          type="button"
          variant={uploaded ? "outline" : "brand"}
          size="sm"
          className={cn(
            "h-9",
            uploaded &&
              "border-emerald-600/50 bg-white text-foreground opacity-100 hover:border-emerald-600 hover:bg-emerald-50 disabled:opacity-50",
          )}
          disabled={locked || uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Uploading…
            </>
          ) : (
            <>
              <FileUp className="size-4" />
              {uploaded ? "Replace file" : "Upload file"}
            </>
          )}
        </Button>
        {!uploaded ? (
          <span className="text-xs text-muted-foreground">PDF, JPG or PNG · max 5 MB</span>
        ) : null}
      </div>
    </li>
  );
}
