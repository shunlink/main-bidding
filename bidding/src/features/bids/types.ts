import type { BidStatus } from "@prisma/client";

export type VendorPublicProfile = {
  companyId: string;
  legalName: string;
  tradeName: string | null;
  city: string | null;
  state: string | null;
};

export type OfferPresentationStatus =
  | "ACTIVE"
  | "AWAITING_CLIENT"
  | "AWAITING_VENDOR"
  | "AGREED"
  | "WITHDRAWN"
  | "REJECTED"
  | "SUPERSEDED"
  | "AWARDED";

export type ClientBidListItem = {
  bidId: string;
  vendor: VendorPublicProfile;
  clientPriceInr: string | null;
  currencyCode: string;
  bidStatus: BidStatus;
  offerStatus: OfferPresentationStatus;
  submittedAt: string;
  updatedAt: string;
  vehicleCount: number;
  hasAgreedOffer: boolean;
};

export type ClientOfferHistoryItem = {
  offerId: string;
  sequenceNumber: number;
  side: "VENDOR" | "CLIENT";
  clientPriceInr: string;
  currencyCode: string;
  createdAt: string;
  status: OfferPresentationStatus;
};

export type VendorOfferHistoryItem = {
  offerId: string;
  sequenceNumber: number;
  side: "VENDOR" | "CLIENT";
  vendorPriceInr: string;
  currencyCode: string;
  createdAt: string;
  status: OfferPresentationStatus;
};

export type ClientBidNegotiationView = {
  bidId: string;
  requirementId: string;
  vendor: VendorPublicProfile;
  bidStatus: BidStatus;
  offerStatus: OfferPresentationStatus;
  latestClientPriceInr: string | null;
  hasAgreedOffer: boolean;
  agreedOfferId: string | null;
  offers: ClientOfferHistoryItem[];
};

export type VendorBidNegotiationView = {
  bidId: string;
  requirementId: string;
  bidStatus: BidStatus;
  offerStatus: OfferPresentationStatus;
  latestVendorPriceInr: string | null;
  hasAgreedOffer: boolean;
  agreedOfferId: string | null;
  offers: VendorOfferHistoryItem[];
};

export type AwardResult = {
  requirementId: string;
  bidId: string;
  bidAcceptanceId: string;
  tripLinkId: string;
  awardedAt: string;
  handoffStatus: "PENDING";
};
