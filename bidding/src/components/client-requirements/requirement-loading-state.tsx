type RequirementLoadingStateProps = {
  label?: string;
};

export function RequirementLoadingState({
  label = "Loading requirements…",
}: RequirementLoadingStateProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-8 text-sm text-slate-600"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span
        className="inline-block size-5 animate-spin rounded-full border-2 border-slate-300 border-t-teal-700"
        aria-hidden="true"
      />
      {label}
    </div>
  );
}
