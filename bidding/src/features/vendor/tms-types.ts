export type VendorTmsTripMilestoneAt = {
  awarded?: string | null;
  dispatched?: string | null;
  inTransit?: string | null;
  delivered?: string | null;
};

export type VendorTmsTripListItem = {
  tripId: string | null;
  lrNumber?: string | null;
  indentId: string;
  indentNumber?: string | null;
  route?: string;
  clientName?: string;
  cargoDescription?: string | null;
  cargoWeightLabel?: string | null;
  milestoneAt?: VendorTmsTripMilestoneAt | null;
  vendorRateInr?: number;
  displayStatus?: string;
  rawTripStatus?: string;
  biddingLoadRequirementId?: string | null;
  kind?: string;
};

export type VendorTmsTripsResponse = {
  items: VendorTmsTripListItem[];
  nextCursor?: string | null;
};

export type VendorTmsPaymentsSummary = {
  outstandingPayableInr: number;
  paidLifetimeInr: number;
  recentPayments: unknown[];
};
