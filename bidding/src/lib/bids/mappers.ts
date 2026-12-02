import type {
  Bid,
  BidAcceptance,
  BidOffer,
  Company,
  LoadRequirement,
  OfferSide,
} from "@prisma/client";
import Decimal from "decimal.js";

import type {
  ClientBidListItem,
  ClientBidNegotiationView,
  ClientOfferHistoryItem,
  VendorBidNegotiationView,
  VendorOfferHistoryItem,
  VendorPublicProfile,
} from "@/features/bids/types";
import type { VendorMyBidListItem } from "@/features/vendor/types";
import { formatVendorRouteLabel, toVendorDiscoveryFields } from "@/lib/client-requirements/mappers";

import { deriveOfferPresentationStatus } from "./lifecycle";

export function toVendorPublicProfile(company: Company): VendorPublicProfile {
  return {
    companyId: company.id,
    legalName: company.legalName,
    tradeName: company.tradeName,
    city: company.city,
    state: company.state,
  };
}

function moneyString(amount: { toString(): string }): string {
  return new Decimal(amount.toString()).toFixed(2);
}

type OfferRow = BidOffer;

export function toClientOfferHistoryItem(
  offer: OfferRow,
  input: {
    bidStatus: Bid["status"];
    latestOfferId: string;
    hasAcceptance: boolean;
    requirementStatus: LoadRequirement["status"];
    isAwardedBid: boolean;
  },
): ClientOfferHistoryItem {
  const isLatest = offer.id === input.latestOfferId;
  return {
    offerId: offer.id,
    sequenceNumber: offer.sequenceNumber,
    side: offer.side,
    clientPriceInr: moneyString(offer.clientPriceAmount),
    currencyCode: offer.currencyCode,
    createdAt: offer.createdAt.toISOString(),
    status: deriveOfferPresentationStatus({
      bidStatus: input.bidStatus,
      latestOfferSide: offer.side,
      hasAcceptance: input.hasAcceptance,
      isLatestOffer: isLatest,
      requirementStatus: input.requirementStatus,
      isAwardedBid: input.isAwardedBid,
    }),
  };
}

export function toVendorOfferHistoryItem(
  offer: OfferRow,
  input: {
    bidStatus: Bid["status"];
    latestOfferId: string;
    hasAcceptance: boolean;
    requirementStatus: LoadRequirement["status"];
    isAwardedBid: boolean;
  },
): VendorOfferHistoryItem {
  const isLatest = offer.id === input.latestOfferId;
  return {
    offerId: offer.id,
    sequenceNumber: offer.sequenceNumber,
    side: offer.side,
    vendorPriceInr: moneyString(offer.vendorPriceAmount),
    currencyCode: offer.currencyCode,
    createdAt: offer.createdAt.toISOString(),
    status: deriveOfferPresentationStatus({
      bidStatus: input.bidStatus,
      latestOfferSide: offer.side,
      hasAcceptance: input.hasAcceptance,
      isLatestOffer: isLatest,
      requirementStatus: input.requirementStatus,
      isAwardedBid: input.isAwardedBid,
    }),
  };
}

export function toClientBidListItem(input: {
  bid: Bid;
  vendor: Company;
  latestOffer: BidOffer | null;
  acceptance: BidAcceptance | null;
  requirement: LoadRequirement;
  vehicleCount: number;
}): ClientBidListItem {
  const latestOffer = input.latestOffer;
  const status = latestOffer
    ? deriveOfferPresentationStatus({
        bidStatus: input.bid.status,
        latestOfferSide: latestOffer.side,
        hasAcceptance: Boolean(input.acceptance),
        isLatestOffer: true,
        requirementStatus: input.requirement.status,
        isAwardedBid: input.requirement.awardedBidId === input.bid.id,
      })
    : "ACTIVE";

  return {
    bidId: input.bid.id,
    vendor: toVendorPublicProfile(input.vendor),
    clientPriceInr: latestOffer
      ? moneyString(latestOffer.clientPriceAmount)
      : null,
    currencyCode: latestOffer?.currencyCode ?? "INR",
    bidStatus: input.bid.status,
    offerStatus: status,
    submittedAt: input.bid.createdAt.toISOString(),
    updatedAt: input.bid.updatedAt.toISOString(),
    vehicleCount: input.vehicleCount,
    hasAgreedOffer: Boolean(input.acceptance),
  };
}

export function toVendorBidListItem(input: {
  bid: Bid;
  latestOffer: BidOffer | null;
  acceptance: BidAcceptance | null;
  requirement: LoadRequirement;
}): VendorMyBidListItem {
  const vendor = toVendorDiscoveryFields(input.requirement);
  const latestOffer = input.latestOffer;
  const offerStatus = latestOffer
    ? deriveOfferPresentationStatus({
        bidStatus: input.bid.status,
        latestOfferSide: latestOffer.side,
        hasAcceptance: Boolean(input.acceptance),
        isLatestOffer: true,
        requirementStatus: input.requirement.status,
        isAwardedBid: input.requirement.awardedBidId === input.bid.id,
      })
    : "ACTIVE";

  return {
    bidId: input.bid.id,
    requirementId: input.requirement.id,
    routeLabel: formatVendorRouteLabel(
      vendor.routeSummary,
      vendor.pickup,
      vendor.destination,
    ),
    requirementTitle: vendor.title,
    materialDescription: vendor.materialDescription,
    vehicleType: vendor.vehicleType as VendorMyBidListItem["vehicleType"],
    quantity: vendor.quantity,
    quantityUnit: vendor.quantityUnit,
    pickupAt: vendor.timing.pickupAt,
    vendorPriceInr: latestOffer ? moneyString(latestOffer.vendorPriceAmount) : null,
    offerStatus,
    bidStatus: input.bid.status,
    updatedAt: input.bid.updatedAt.toISOString(),
  };
}

export function toClientNegotiationView(input: {
  bid: Bid;
  vendor: Company;
  offers: BidOffer[];
  acceptance: BidAcceptance | null;
  requirement: LoadRequirement;
}): ClientBidNegotiationView {
  const latest = input.offers[input.offers.length - 1] ?? null;
  const latestOfferId = latest?.id ?? "";
  const historyContext = {
    bidStatus: input.bid.status,
    latestOfferId,
    hasAcceptance: Boolean(input.acceptance),
    requirementStatus: input.requirement.status,
    isAwardedBid: input.requirement.awardedBidId === input.bid.id,
  };

  const offerStatus = latest
    ? deriveOfferPresentationStatus({
        bidStatus: input.bid.status,
        latestOfferSide: latest.side,
        hasAcceptance: Boolean(input.acceptance),
        isLatestOffer: true,
        requirementStatus: input.requirement.status,
        isAwardedBid: historyContext.isAwardedBid,
      })
    : "ACTIVE";

  return {
    bidId: input.bid.id,
    requirementId: input.bid.loadRequirementId ?? input.requirement.id,
    vendor: toVendorPublicProfile(input.vendor),
    bidStatus: input.bid.status,
    offerStatus,
    latestClientPriceInr: latest ? moneyString(latest.clientPriceAmount) : null,
    hasAgreedOffer: Boolean(input.acceptance),
    agreedOfferId: input.acceptance?.acceptedOfferId ?? null,
    offers: input.offers.map((offer) =>
      toClientOfferHistoryItem(offer, historyContext),
    ),
  };
}

export function toVendorNegotiationView(input: {
  bid: Bid;
  offers: BidOffer[];
  acceptance: BidAcceptance | null;
  requirement: LoadRequirement;
}): VendorBidNegotiationView {
  const latest = input.offers[input.offers.length - 1] ?? null;
  const latestOfferId = latest?.id ?? "";
  const historyContext = {
    bidStatus: input.bid.status,
    latestOfferId,
    hasAcceptance: Boolean(input.acceptance),
    requirementStatus: input.requirement.status,
    isAwardedBid: input.requirement.awardedBidId === input.bid.id,
  };

  const offerStatus = latest
    ? deriveOfferPresentationStatus({
        bidStatus: input.bid.status,
        latestOfferSide: latest.side,
        hasAcceptance: Boolean(input.acceptance),
        isLatestOffer: true,
        requirementStatus: input.requirement.status,
        isAwardedBid: historyContext.isAwardedBid,
      })
    : "ACTIVE";

  return {
    bidId: input.bid.id,
    requirementId: input.bid.loadRequirementId ?? input.requirement.id,
    bidStatus: input.bid.status,
    offerStatus,
    latestVendorPriceInr: latest ? moneyString(latest.vendorPriceAmount) : null,
    hasAgreedOffer: Boolean(input.acceptance),
    agreedOfferId: input.acceptance?.acceptedOfferId ?? null,
    offers: input.offers.map((offer) =>
      toVendorOfferHistoryItem(offer, historyContext),
    ),
  };
}

export function recipientSideForLatest(latestSide: OfferSide): OfferSide {
  return latestSide === "VENDOR" ? "CLIENT" : "VENDOR";
}
