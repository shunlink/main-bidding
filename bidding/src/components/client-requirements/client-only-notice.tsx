import { Lock } from "lucide-react";
import type { ReactNode } from "react";

type ClientOnlyNoticeProps = {
  children?: ReactNode;
};

/** Marks information that must not appear on vendor-facing surfaces. */
export function ClientOnlyNotice({ children }: ClientOnlyNoticeProps) {
  return (
    <div
      className="flex items-start gap-2 rounded-lg border border-dashed border-brand/30 bg-brand/5 px-3 py-2 text-xs text-muted-foreground"
      role="note"
    >
      <Lock className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden />
      <span>
        <span className="font-semibold text-foreground">Private to you — </span>
        {children ??
          "This information is not shared with vendors or shown on public bid views."}
      </span>
    </div>
  );
}
