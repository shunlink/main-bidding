import type { RequirementVehicleType } from "@prisma/client";

/** Maps Bidding requirement vehicle types to TMS `vehicleTypeCode` values. */
const VEHICLE_TYPE_TO_TMS: Record<RequirementVehicleType, string> = {
  OPEN_BODY: "TRUCK_32FT_SINGLE",
  CONTAINER: "TRUCK_32FT_MULTI",
  TRAILER: "TRUCK_32FT_MULTI",
  TANKER: "TRUCK_32FT_SINGLE",
  REFRIGERATED: "TRUCK_32FT_SINGLE",
  OTHER: "TRUCK_32FT_SINGLE",
};

const BODY_TYPE_HINT: Partial<Record<RequirementVehicleType, string>> = {
  OPEN_BODY: "OPEN",
  CONTAINER: "CONTAINER",
  TANKER: "TANKER",
  REFRIGERATED: "REEFER",
};

export function mapRequirementVehicleToTms(input: {
  vehicleType: RequirementVehicleType;
  log?: (message: string) => void;
}): { vehicleTypeCode: string; bodyTypeCode?: string } {
  const code = VEHICLE_TYPE_TO_TMS[input.vehicleType];
  if (!code) {
    input.log?.(
      `Unmapped RequirementVehicleType ${input.vehicleType}; using TRUCK_32FT_SINGLE`,
    );
    return { vehicleTypeCode: "TRUCK_32FT_SINGLE", bodyTypeCode: "OPEN" };
  }
  return {
    vehicleTypeCode: code,
    bodyTypeCode: BODY_TYPE_HINT[input.vehicleType],
  };
}
