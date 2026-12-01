import type {
  Bid,
  BidAcceptance,
  BidOffer,
  Company,
  CuratedQuote,
  LoadRequirement,
} from "@prisma/client";
import Decimal from "decimal.js";

import {
  parseRouteDetails,
  parseTiming,
} from "@/lib/client-requirements/mappers";
import { AppError } from "@/lib/security/errors";

import type { AwardHandoffBody } from "./tms-schemas";
import { mapRequirementVehicleToTms } from "./vehicle-type-map";

type AwardHandoffContext = {
  requirement: LoadRequirement;
  bid: Bid & { vendorCompany: Company };
  acceptance: BidAcceptance;
  acceptedOffer: BidOffer;
  idempotencyKey: string;
  clientCompany: Pick<Company, "id" | "tmsClientId">;
};

function locationToLanePoint(
  location: {
    label: string;
    city?: string;
    state?: string;
    pincode?: string;
  },
  company?: Pick<Company, "legalName" | "gstin" | "contactPhone"> | null,
) {
  return {
    city: location.city ?? null,
    state: location.state ?? null,
    pincode: location.pincode ?? null,
    addressLine1: location.label || null,
    partyName: company?.legalName ?? null,
    phone: company?.contactPhone ?? null,
    gstin: company?.gstin ?? null,
  };
}

function quantityToWeight(
  quantity: LoadRequirement["quantity"],
  unit: LoadRequirement["quantityUnit"],
): { weightValue: number | null; weightUnit: string } {
  const value = new Decimal(quantity.toString()).toNumber();
  if (unit === "MT") {
    return { weightValue: value, weightUnit: "MT" };
  }
  return { weightValue: value, weightUnit: unit };
}

export function buildAwardHandoffBody(
  input: AwardHandoffContext,
): AwardHandoffBody {
  if (!input.clientCompany.tmsClientId) {
    throw new AppError("Client company is not synced to TMS yet.", {
      statusCode: 409,
      code: "CLIENT_NOT_TMS_SYNCED",
      expose: false,
    });
  }
  if (!input.bid.vendorCompany.tmsVendorId) {
    throw new AppError("Vendor company is not synced to TMS yet.", {
      statusCode: 409,
      code: "VENDOR_NOT_TMS_SYNCED",
      expose: false,
    });
  }

  const route = parseRouteDetails(input.requirement.routeDetails);
  const timing = parseTiming(input.requirement.timing);
  const { vehicleTypeCode, bodyTypeCode } = mapRequirementVehicleToTms({
    vehicleType: input.requirement.vehicleType,
    log: (message) => console.warn(`[tms-handoff] ${message}`),
  });
  const weight = quantityToWeight(
    input.requirement.quantity,
    input.requirement.quantityUnit,
  );

  if (!input.requirement.clientBudgetAmount) {
    throw new AppError(
      "Load requirement must have a client budget before TMS handoff.",
      {
        statusCode: 409,
        code: "CLIENT_BUDGET_REQUIRED",
        expose: false,
      },
    );
  }
  const clientPrice = new Decimal(
    input.requirement.clientBudgetAmount.toString(),
  ).toNumber();
  const vendorPrice = new Decimal(
    input.acceptedOffer.vendorPriceAmount.toString(),
  ).toNumber();

  return {
    idempotencyKey: input.idempotencyKey,
    loadRequirementId: input.requirement.id,
    bidId: input.bid.id,
    bidAcceptanceId: input.acceptance.id,
    clientBiddingCompanyId: input.requirement.clientCompanyId,
    vendorBiddingCompanyId: input.bid.vendorCompanyId,
    clientPriceInr: clientPrice,
    vendorPriceInr: vendorPrice,
    lane: {
      from: locationToLanePoint(route.pickup),
      to: locationToLanePoint(route.destination),
    },
    cargo: {
      materialDescription: input.requirement.materialDescription,
      vehicleTypeCode,
      bodyTypeCode: bodyTypeCode ?? null,
      weightValue: weight.weightValue,
      weightUnit: weight.weightUnit,
      reportingAt: timing.pickupAt || null,
      cargoTypeCode: "GENERAL",
    },
    placement: { vehicleRegistration: null, driver: null },
    externalRefs: {
      biddingTripLinkIdempotencyKey: input.idempotencyKey,
    },
    remarks: input.requirement.additionalInstructions,
  };
}

type CuratedAwardHandoffContext = {
  requirement: LoadRequirement;
  quote: CuratedQuote;
  auctionId: string;
  idempotencyKey: string;
  clientCompany: Pick<Company, "id" | "tmsClientId">;
  vendorCompany: Pick<Company, "id" | "tmsVendorId" | "legalName" | "gstin" | "contactPhone">;
};

export function buildCuratedAwardHandoffBody(
  input: CuratedAwardHandoffContext,
): AwardHandoffBody {
  if (!input.clientCompany.tmsClientId) {
    throw new AppError("Client company is not synced to TMS yet.", {
      statusCode: 409,
      code: "CLIENT_NOT_TMS_SYNCED",
      expose: true,
    });
  }
  if (!input.vendorCompany.tmsVendorId) {
    throw new AppError("Vendor company is not synced to TMS yet.", {
      statusCode: 409,
      code: "VENDOR_NOT_TMS_SYNCED",
      expose: true,
    });
  }

  const route = parseRouteDetails(input.requirement.routeDetails);
  const timing = parseTiming(input.requirement.timing);
  const { vehicleTypeCode, bodyTypeCode } = mapRequirementVehicleToTms({
    vehicleType: input.requirement.vehicleType,
    log: (message) => console.warn(`[tms-handoff] ${message}`),
  });
  const weight = quantityToWeight(
    input.requirement.quantity,
    input.requirement.quantityUnit,
  );

  const clientPrice = new Decimal(input.quote.clientPrice.toString()).toNumber();
  const vendorPrice = new Decimal(input.quote.vendorPrice.toString()).toNumber();

  return {
    idempotencyKey: input.idempotencyKey,
    loadRequirementId: input.requirement.id,
    bidId: input.quote.id,
    bidAcceptanceId: null,
    clientBiddingCompanyId: input.requirement.clientCompanyId,
    vendorBiddingCompanyId: input.quote.vendorCompanyId,
    clientPriceInr: clientPrice,
    vendorPriceInr: vendorPrice,
    lane: {
      from: locationToLanePoint(route.pickup),
      to: locationToLanePoint(route.destination, input.vendorCompany),
    },
    cargo: {
      materialDescription: input.requirement.materialDescription,
      vehicleTypeCode,
      bodyTypeCode: bodyTypeCode ?? null,
      weightValue: weight.weightValue,
      weightUnit: weight.weightUnit,
      packageCount:
        input.requirement.quantityUnit === "UNITS"
          ? new Decimal(input.requirement.quantity.toString()).toNumber()
          : null,
      reportingAt: timing.pickupAt || null,
      cargoTypeCode: "GENERAL",
    },
    placement: { vehicleRegistration: null, driver: null },
    externalRefs: {
      biddingAuctionId: input.auctionId,
      biddingCuratedQuoteId: input.quote.id,
    },
    remarks: input.requirement.additionalInstructions,
  };
}
