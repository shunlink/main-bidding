import type { Company, EmptyVehiclePosting } from "@prisma/client";

import type { PublicEmptyVehicle } from "./types";

export function toPublicEmptyVehicle(
  posting: EmptyVehiclePosting,
  vendor: Pick<Company, "legalName" | "tradeName" | "city" | "state">,
): PublicEmptyVehicle {
  return {
    id: posting.id,
    currentLocation: posting.currentLocation,
    preferredDestination: posting.preferredDestination,
    vehicleType: posting.vehicleType,
    availableDate: posting.availableDate.toISOString(),
    createdAt: posting.createdAt.toISOString(),
    vendorDisplayName: vendor.tradeName?.trim() || vendor.legalName,
    vendorCity: vendor.city,
    vendorState: vendor.state,
  };
}
