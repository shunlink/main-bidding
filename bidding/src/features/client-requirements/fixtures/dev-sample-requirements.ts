/**
 * Development-only sample rows for UI previews. Not used by production API routes.
 */

import type { ClientRequirementDetail, ClientRequirementListItem } from "../types";

const baseDetail = (
  overrides: Partial<ClientRequirementDetail> &
    Pick<ClientRequirementDetail, "id" | "status" | "title">,
): ClientRequirementDetail => ({
  routeSummary: "Pune, MH → Bengaluru, KA",
  vehicleType: "OPEN_BODY",
  quantity: 18,
  quantityUnit: "MT",
  pickupAt: "2026-10-15T06:00:00.000Z",
  updatedAt: "2026-10-10T08:30:00.000Z",
  createdAt: "2026-10-08T10:00:00.000Z",
  pickup: {
    label: "Chakan industrial area, Pune",
    city: "Pune",
    state: "Maharashtra",
    pincode: "410501",
  },
  destination: {
    label: "Peenya warehouse cluster",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560058",
  },
  timing: {
    pickupAt: "2026-10-15T06:00:00.000Z",
    deliveryBy: "2026-10-16T18:00:00.000Z",
  },
  materialDescription: "Bagged cement, palletized, no top loading.",
  vehicleRequirements: "Tarpaulin mandatory, minimum 32 ft open body.",
  additionalInstructions: "Driver must carry valid ID and delivery challan copy.",
  version: 1,
  singleTruck: true,
  ...overrides,
});

export const DEV_SAMPLE_REQUIREMENT_DETAILS: ClientRequirementDetail[] = [
  baseDetail({
    id: "dev-req-001",
    status: "DRAFT",
    title: "Pune to Bengaluru cement — October slot",
    clientBudgetInr: "85000.00",
  }),
  baseDetail({
    id: "dev-req-002",
    status: "PUBLISHED",
    title: "Steel coils — Mumbai to Nagpur",
    routeSummary: "Mumbai, MH → Nagpur, MH",
    vehicleType: "TRAILER",
    quantity: 1,
    quantityUnit: "TRIPS",
    pickupAt: "2026-10-12T04:00:00.000Z",
    publishedAt: "2026-10-09T12:00:00.000Z",
    pickup: {
      label: "JNPT yard",
      city: "Mumbai",
      state: "Maharashtra",
    },
    destination: {
      label: "MIHAN SEZ",
      city: "Nagpur",
      state: "Maharashtra",
    },
    materialDescription: "HR coils, single trailer load.",
    vehicleRequirements: "Low-bed trailer, chains and edge protectors.",
  }),
  baseDetail({
    id: "dev-req-003",
    status: "CLOSED",
    title: "Agri produce — Indore cold chain",
    routeSummary: "Indore, MP → Ahmedabad, GJ",
    vehicleType: "REFRIGERATED",
    quantity: 12,
    quantityUnit: "MT",
    pickupAt: "2026-09-28T05:00:00.000Z",
    updatedAt: "2026-10-01T09:15:00.000Z",
  }),
  baseDetail({
    id: "dev-req-004",
    status: "CANCELLED",
    title: "Cancelled trial load",
    routeSummary: "Chennai → Coimbatore",
    pickupAt: "2026-11-01T08:00:00.000Z",
  }),
];

export const DEV_SAMPLE_REQUIREMENT_LIST: ClientRequirementListItem[] =
  DEV_SAMPLE_REQUIREMENT_DETAILS.map(
    ({
      id,
      status,
      title,
      routeSummary,
      vehicleType,
      quantity,
      quantityUnit,
      pickupAt,
      updatedAt,
    }) => ({
      id,
      status,
      title,
      routeSummary,
      vehicleType,
      quantity,
      quantityUnit,
      pickupAt,
      updatedAt,
    }),
  );
