import type { BidStatus, LoadRequirementStatus, OfferSide } from "@prisma/client";

import {
  isRequirementOpenForBidding,
  isRequirementOpenForNegotiation,
} from "@/lib/client-requirements/lifecycle";
import { AppError } from "@/lib/security/errors";

export type OfferPresentationStatus =
  | "ACTIVE"
  | "AWAITING_CLIENT"
  | "AWAITING_VENDOR"
  | "AGREED"
  | "WITHDRAWN"
  | "REJECTED"
  | "SUPERSEDED"
  | "AWARDED";

export function assertRequirementOpenForBidding(status: LoadRequirementStatus): void {
  if (!isRequirementOpenForBidding(status)) {
    throw new AppError("This requirement is not open for bidding.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_OPEN",
      expose: true,
    });
  }
}

export function assertRequirementOpenForNegotiation(
  status: LoadRequirementStatus,
): void {
  if (!isRequirementOpenForNegotiation(status)) {
    throw new AppError("This requirement is not open for negotiation.", {
      statusCode: 409,
      code: "REQUIREMENT_NOT_OPEN",
      expose: true,
    });
  }
}

export function assertBidMutable(status: BidStatus): void {
  if (status !== "ACTIVE") {
    throw new AppError("This bid is no longer open for changes.", {
      statusCode: 409,
      code: "BID_NOT_ACTIVE",
      expose: true,
    });
  }
}

export function assertVendorMayWithdraw(status: BidStatus): void {
  if (status !== "ACTIVE") {
    throw new AppError("Only active bids can be withdrawn.", {
      statusCode: 409,
      code: "BID_NOT_WITHDRAWABLE",
      expose: true,
    });
  }
}

export function assertClientMayRejectBid(status: BidStatus): void {
  if (status !== "ACTIVE") {
    throw new AppError("This bid cannot be rejected.", {
      statusCode: 409,
      code: "BID_NOT_REJECTABLE",
      expose: true,
    });
  }
}

export function deriveOfferPresentationStatus(input: {
  bidStatus: BidStatus;
  latestOfferSide: OfferSide | null;
  hasAcceptance: boolean;
  isLatestOffer: boolean;
  requirementStatus: LoadRequirementStatus;
  isAwardedBid: boolean;
}): OfferPresentationStatus {
  if (!input.isLatestOffer) {
    return "SUPERSEDED";
  }

  if (input.isAwardedBid && input.requirementStatus === "AWARDED") {
    return "AWARDED";
  }

  switch (input.bidStatus) {
    case "WITHDRAWN":
      return "WITHDRAWN";
    case "REJECTED":
      return "REJECTED";
    case "SUPERSEDED":
      return "SUPERSEDED";
    case "ACCEPTED":
      return input.requirementStatus === "AWARDED" ? "AWARDED" : "AGREED";
    case "ACTIVE":
    default:
      break;
  }

  if (input.hasAcceptance) {
    return "AGREED";
  }

  if (!input.latestOfferSide) {
    return "ACTIVE";
  }

  return input.latestOfferSide === "VENDOR" ? "AWAITING_CLIENT" : "AWAITING_VENDOR";
}

export function assertCounterofferTurn(input: {
  latestOfferSide: OfferSide;
  actorSide: OfferSide;
}): void {
  if (input.latestOfferSide === input.actorSide) {
    throw new AppError(
      "Wait for the other party to respond before submitting another offer.",
      {
        statusCode: 409,
        code: "NOT_YOUR_TURN",
        expose: true,
      },
    );
  }
}

export function assertAcceptanceTurn(input: {
  latestOfferSide: OfferSide;
  actorSide: OfferSide;
}): void {
  if (input.latestOfferSide === input.actorSide) {
    throw new AppError("You cannot accept your own offer.", {
      statusCode: 409,
      code: "CANNOT_ACCEPT_OWN_OFFER",
      expose: true,
    });
  }
}
