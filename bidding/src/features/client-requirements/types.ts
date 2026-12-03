/**
 * Client-portal view models. Shapes are UI-oriented and may extend the current
 * Prisma `LoadRequirement` row until Phase 2 API fields are confirmed.
 */

export const REQUIREMENT_STATUSES = [
  "DRAFT",
  "PUBLISHED",
  "AUCTION_LIVE",
  "AUCTION_CLOSED",
  "CURATED",
  "AWARDED",
  "INDENT_CREATED",
  "CLOSED",
  "CANCELLED",
] as const;

export type RequirementStatus = (typeof REQUIREMENT_STATUSES)[number];

export const VEHICLE_TYPES = [
  "OPEN_BODY",
  "CONTAINER",
  "TRAILER",
  "TANKER",
  "REFRIGERATED",
  "OTHER",
] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];

export type RequirementLocation = {
  label: string;
  city?: string;
  state?: string;
  pincode?: string;
};

export type RequirementTiming = {
  pickupAt: string;
  deliveryBy?: string;
  /** Hours of live bidding after admin starts auction (min 2). */
  bidDurationHours: number;
};

/** Fields the create/edit form collects (client-visible only). */
export type RequirementFormValues = {
  /** Derived on save from pickup/destination cities; not collected in the form. */
  title?: string;
  pickup: RequirementLocation;
  destination: RequirementLocation;
  timing: RequirementTiming;
  materialDescription: string;
  quantity: number;
  quantityUnit: "MT" | "UNITS" | "TRIPS";
  vehicleType: VehicleType;
  vehicleRequirements: string;
  /** Required for publish and opening-bid margin; never shown in vendor-facing surfaces. */
  clientBudgetInr: string;
  additionalInstructions: string;
};

export type ClientRequirementListItem = {
  id: string;
  status: RequirementStatus;
  title: string;
  routeSummary: string;
  /** City-only lane label, e.g. `Pune → Chennai`. */
  routeCitySummary: string;
  bidCount: number;
  materialDescription: string;
  vehicleType: VehicleType;
  quantity: number;
  quantityUnit: RequirementFormValues["quantityUnit"];
  pickupAt: string;
  updatedAt: string;
};

export type ClientRequirementDetail = ClientRequirementListItem & {
  pickup: RequirementLocation;
  destination: RequirementLocation;
  timing: RequirementTiming;
  materialDescription: string;
  vehicleRequirements: string;
  /** Present only in client-authenticated detail responses. */
  clientBudgetInr?: string;
  additionalInstructions: string;
  createdAt: string;
  publishedAt?: string;
  /** Optimistic concurrency token for draft edits and publish. */
  version: number;
  singleTruck: boolean;
  tmsHandoff?: {
    status: "PENDING" | "IN_PROGRESS" | "SUCCEEDED" | "FAILED" | "CANCELLED";
    indentRef: string | null;
    indentNumber: string | null;
  };
};

export type RequirementsListQuery = {
  search: string;
  status: RequirementStatus | "ALL";
  vehicleType: VehicleType | "ALL";
  pickupFrom?: string;
  pickupTo?: string;
  sortBy: "pickupAt" | "updatedAt" | "status";
  sortDir: "asc" | "desc";
  page: number;
  pageSize: number;
};

export type RequirementsListResult = {
  items: ClientRequirementListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type DashboardSummary = {
  total: number;
  byStatus: Record<RequirementStatus, number>;
  upcomingPickups: number;
};
