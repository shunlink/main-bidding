import type { LoadRequirementStatus } from "@prisma/client";

import { AppError } from "@/lib/security/errors";

export type RequirementLifecycleAction =
  | "publish"
  | "start_auction"
  | "close_auction"
  | "finalize_curation"
  | "award"
  | "create_indent"
  | "close"
  | "cancel";

const TRANSITIONS: Record<
  LoadRequirementStatus,
  Partial<Record<RequirementLifecycleAction, LoadRequirementStatus>>
> = {
  DRAFT: {
    publish: "PUBLISHED",
    cancel: "CANCELLED",
  },
  PUBLISHED: {
    start_auction: "AUCTION_LIVE",
    cancel: "CANCELLED",
  },
  AUCTION_LIVE: {
    close_auction: "AUCTION_CLOSED",
    cancel: "CANCELLED",
  },
  AUCTION_CLOSED: {
    finalize_curation: "CURATED",
    cancel: "CANCELLED",
  },
  CURATED: {
    award: "AWARDED",
    cancel: "CANCELLED",
  },
  AWARDED: {
    create_indent: "INDENT_CREATED",
    close: "CLOSED",
  },
  INDENT_CREATED: {
    close: "CLOSED",
  },
  CLOSED: {},
  CANCELLED: {},
};

export function nextStatusForAction(
  current: LoadRequirementStatus,
  action: RequirementLifecycleAction,
): LoadRequirementStatus {
  const next = TRANSITIONS[current]?.[action];
  if (!next) {
    throw new AppError(
      `Cannot ${action} a requirement in ${current} status.`,
      {
        statusCode: 409,
        code: "INVALID_STATUS_TRANSITION",
        expose: true,
      },
    );
  }
  return next;
}

export function assertEditableDraft(status: LoadRequirementStatus): void {
  if (status !== "DRAFT") {
    throw new AppError("Only draft requirements can be edited.", {
      statusCode: 409,
      code: "NOT_EDITABLE",
      expose: true,
    });
  }
}

export function isTerminalStatus(status: LoadRequirementStatus): boolean {
  return status === "CANCELLED" || status === "CLOSED";
}

/** Requirement statuses where reverse-auction bidding is allowed. */
export const REQUIREMENT_STATUSES_OPEN_FOR_BIDDING: readonly LoadRequirementStatus[] =
  ["AUCTION_LIVE"] as const;

export function isRequirementOpenForBidding(
  status: LoadRequirementStatus,
): boolean {
  return (REQUIREMENT_STATUSES_OPEN_FOR_BIDDING as readonly string[]).includes(
    status,
  );
}

/** Requirement statuses where offer-chain negotiation (counter/accept) is allowed. */
export const REQUIREMENT_STATUSES_OPEN_FOR_NEGOTIATION: readonly LoadRequirementStatus[] =
  ["CURATED"] as const;

export function isRequirementOpenForNegotiation(
  status: LoadRequirementStatus,
): boolean {
  return (
    REQUIREMENT_STATUSES_OPEN_FOR_NEGOTIATION as readonly string[]
  ).includes(status);
}
