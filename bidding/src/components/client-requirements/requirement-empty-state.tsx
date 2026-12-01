import { Button } from "@/components/ui/button";

type RequirementEmptyStateProps = {
  title?: string;
  description?: string;
  onCreateClick?: () => void;
  createDisabled?: boolean;
};

export function RequirementEmptyState({
  title = "No load requirements yet",
  description = "Create a requirement to invite vendor bids. List data will load from the API once Phase 2 integration is complete.",
  onCreateClick,
  createDisabled = true,
}: RequirementEmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"
      role="status"
    >
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-600">{description}</p>
      {onCreateClick ? (
        <Button
          type="button"
          className="mt-6"
          onClick={onCreateClick}
          disabled={createDisabled}
          title={
            createDisabled
              ? "Connect create flow to the client requirements API in Phase 2"
              : undefined
          }
        >
          Create requirement
        </Button>
      ) : null}
    </div>
  );
}
