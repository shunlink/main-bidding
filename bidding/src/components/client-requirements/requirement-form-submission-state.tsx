type SubmissionPhase = "idle" | "submitting" | "success" | "error";

type RequirementFormSubmissionStateProps = {
  phase: SubmissionPhase;
  serverError?: string | null;
  integrationPendingMessage?: string;
};

export function RequirementFormSubmissionState({
  phase,
  serverError,
  integrationPendingMessage = "Saving is not connected to the API yet. Wire `onSubmit` when client requirement routes are available.",
}: RequirementFormSubmissionStateProps) {
  if (phase === "idle" && !serverError) {
    return (
      <p className="text-xs text-slate-500" role="status">
        {integrationPendingMessage}
      </p>
    );
  }

  if (phase === "submitting") {
    return (
      <p className="text-sm text-slate-700" role="status" aria-live="polite">
        Submitting…
      </p>
    );
  }

  if (phase === "success") {
    return (
      <p className="text-sm text-teal-800" role="status">
        Submitted successfully.
      </p>
    );
  }

  if (serverError || phase === "error") {
    return (
      <p className="text-sm text-red-700" role="alert">
        {serverError ?? "Something went wrong. Try again or contact support."}
      </p>
    );
  }

  return null;
}
