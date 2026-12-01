import type { RequirementStatus, VehicleType } from "./types";

export const REQUIREMENT_STATUS_LABELS: Record<RequirementStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  AUCTION_LIVE: "Auction live",
  AUCTION_CLOSED: "Auction closed",
  CURATED: "Quotes ready",
  AWARDED: "Awarded",
  INDENT_CREATED: "Indent created",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  OPEN_BODY: "Open body",
  CONTAINER: "Container",
  TRAILER: "Trailer",
  TANKER: "Tanker",
  REFRIGERATED: "Refrigerated",
  OTHER: "Other",
};

export const DEFAULT_PAGE_SIZE = 10;

export const EMPTY_FORM_VALUES = {
  pickup: { label: "", city: "", state: "", pincode: "" },
  destination: { label: "", city: "", state: "", pincode: "" },
  timing: { pickupAt: "", deliveryBy: "", bidDurationHours: 6 },
  materialDescription: "",
  quantity: 1,
  quantityUnit: "MT" as const,
  vehicleType: "OPEN_BODY" as VehicleType,
  vehicleRequirements: "",
  clientBudgetInr: "",
  additionalInstructions: "",
};
