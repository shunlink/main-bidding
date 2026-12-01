import type { VehicleType } from "@/features/client-requirements/types";
import type {
  RequirementLocation,
  RequirementTiming,
} from "@/features/client-requirements/types";

export type VendorDashboardSummary = {
  fleet: { vehicles: number; drivers: number; activeVehicles: number };
  discovery: { publishedLoads: number };
  onboarding: {
    status: string | null;
    companyStatus: string;
  };
};

export type VendorRequirementListItem = {
  id: string;
  title: string;
  routeSummary: string;
  vehicleType: VehicleType;
  quantity: number;
  quantityUnit: "MT" | "UNITS" | "TRIPS";
  pickupAt: string;
  publishedAt?: string;
  auctionScheduledCloseAt?: string | null;
};

export type VendorRequirementDetail = VendorRequirementListItem & {
  pickup: RequirementLocation;
  destination: RequirementLocation;
  timing: RequirementTiming;
  materialDescription: string;
  vehicleRequirements: string;
  additionalInstructions: string;
  singleTruck: boolean;
  auctionId: string | null;
  auctionCurrentLowestPrice: number | null;
  /** House vendor only: auction started but opening bid not placed yet. */
  auctionOpeningPhase?: boolean;
  auctionScheduledCloseAt?: string | null;
};

export type VendorVehicle = {
  id: string;
  registration: string;
  vehicleType: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type VendorDriver = {
  id: string;
  fullName: string;
  phone: string | null;
  licenseNo: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type VendorDiscoveryListQuery = {
  search: string;
  vehicleType: VehicleType | "ALL";
  matchMyFleet: boolean;
  sortBy: "publishedAt" | "pickupAt";
  sortDir: "asc" | "desc";
  page: number;
  pageSize: number;
};

export type VendorDiscoveryListResult = {
  items: VendorRequirementListItem[];
  total: number;
  page: number;
  pageSize: number;
};
