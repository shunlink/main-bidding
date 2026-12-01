export type PublicEmptyVehicle = {
  id: string;
  currentLocation: string;
  preferredDestination: string | null;
  vehicleType: string;
  availableDate: string;
  createdAt: string;
  vendorDisplayName: string;
  vendorCity: string | null;
  vendorState: string | null;
};
