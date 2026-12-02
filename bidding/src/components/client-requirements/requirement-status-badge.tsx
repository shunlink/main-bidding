import type { RequirementStatus } from "@/features/client-requirements/types";
import { REQUIREMENT_STATUS_LABELS } from "@/features/client-requirements/constants";
import { StatusPill } from "@/components/ui/status-pill";

const STATUS_TONES = {
  DRAFT: "muted",
  PUBLISHED: "brand",
  AUCTION_LIVE: "brand",
  AUCTION_CLOSED: "neutral",
  CURATED: "brand",
  AWARDED: "success",
  INDENT_CREATED: "success",
  CLOSED: "neutral",
  CANCELLED: "danger",
} as const satisfies Record<RequirementStatus, string>;

type RequirementStatusBadgeProps = {
  status: RequirementStatus;
  className?: string;
};

export function RequirementStatusBadge({
  status,
  className = "",
}: RequirementStatusBadgeProps) {
  return (
    <StatusPill
      tone={STATUS_TONES[status]}
      pulse={status === "PUBLISHED" || status === "AUCTION_LIVE" || status === "CURATED" || status === "AUCTION_CLOSED"}
      className={className}
    >
      {status === "PUBLISHED" || status === "AUCTION_LIVE"
        ? "Live"
        : status === "CURATED" || status === "AUCTION_CLOSED"
          ? "Rates ready"
          : status === "AWARDED"
            ? "Awarded"
            : status === "DRAFT"
              ? "Draft"
              : REQUIREMENT_STATUS_LABELS[status]}
    </StatusPill>
  );
}
