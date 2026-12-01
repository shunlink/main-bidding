import type { RequirementVehicleType } from "@prisma/client";

import type { VendorDriver, VendorVehicle } from "@/features/vendor/types";
import { logAuditEvent } from "@/lib/audit/log-audit-event";
import { assertCanSubmitBid } from "@/lib/authorization/onboarding";
import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/security/errors";

import {
  driverBodySchema,
  driverUpdateSchema,
  vehicleBodySchema,
  vehicleUpdateSchema,
} from "./validation";

function toVehicle(row: {
  id: string;
  registration: string;
  vehicleType: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): VendorVehicle {
  return {
    id: row.id,
    registration: row.registration,
    vehicleType: row.vehicleType,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toDriver(row: {
  id: string;
  fullName: string;
  phone: string | null;
  licenseNo: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): VendorDriver {
  return {
    id: row.id,
    fullName: row.fullName,
    phone: row.phone,
    licenseNo: row.licenseNo,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function requireApprovedVendor(input: {
  userId: string;
  companyId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
  });
  await assertCanSubmitBid({
    userId: input.userId,
    companyId: input.companyId,
  });
}

async function requireVendorAdmin(input: {
  userId: string;
  companyId: string;
}) {
  await requireCompanyAccess({
    userId: input.userId,
    companyId: input.companyId,
    kind: "VENDOR",
    minRole: "COMPANY_ADMIN",
  });
  await assertCanSubmitBid({
    userId: input.userId,
    companyId: input.companyId,
  });
}

async function getVehicleForCompany(companyId: string, vehicleId: string) {
  const row = await prisma.vehicle.findFirst({
    where: { id: vehicleId, companyId },
  });
  if (!row) {
    throw new AppError("Vehicle not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return row;
}

async function getDriverForCompany(companyId: string, driverId: string) {
  const row = await prisma.driver.findFirst({
    where: { id: driverId, companyId },
  });
  if (!row) {
    throw new AppError("Driver not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }
  return row;
}

export async function listVendorVehicles(input: {
  userId: string;
  companyId: string;
}) {
  await requireApprovedVendor(input);
  const rows = await prisma.vehicle.findMany({
    where: { companyId: input.companyId },
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(toVehicle);
}

export async function createVendorVehicle(input: {
  userId: string;
  companyId: string;
  body: unknown;
}) {
  await requireVendorAdmin(input);
  const data = vehicleBodySchema.parse(input.body);
  const registration = data.registration.toUpperCase();

  const existing = await prisma.vehicle.findFirst({
    where: { companyId: input.companyId, registration },
  });
  if (existing) {
    throw new AppError("A vehicle with this registration already exists.", {
      statusCode: 409,
      code: "DUPLICATE_REGISTRATION",
      expose: true,
    });
  }

  const created = await prisma.vehicle.create({
    data: {
      companyId: input.companyId,
      registration,
      vehicleType: data.vehicleType,
      isActive: data.isActive,
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Vehicle",
    entityId: created.id,
    action: "CREATED",
    metadata: { registration },
  });

  return toVehicle(created);
}

export async function updateVendorVehicle(input: {
  userId: string;
  companyId: string;
  vehicleId: string;
  body: unknown;
}) {
  await requireVendorAdmin(input);
  const patch = vehicleUpdateSchema.parse(input.body);
  await getVehicleForCompany(input.companyId, input.vehicleId);

  if (patch.registration) {
    const registration = patch.registration.toUpperCase();
    const duplicate = await prisma.vehicle.findFirst({
      where: {
        companyId: input.companyId,
        registration,
        NOT: { id: input.vehicleId },
      },
    });
    if (duplicate) {
      throw new AppError("A vehicle with this registration already exists.", {
        statusCode: 409,
        code: "DUPLICATE_REGISTRATION",
        expose: true,
      });
    }
  }

  const updated = await prisma.vehicle.update({
    where: { id: input.vehicleId },
    data: {
      ...(patch.registration
        ? { registration: patch.registration.toUpperCase() }
        : {}),
      ...(patch.vehicleType !== undefined
        ? { vehicleType: patch.vehicleType }
        : {}),
      ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Vehicle",
    entityId: updated.id,
    action: "UPDATED",
  });

  return toVehicle(updated);
}

export async function getVendorVehicle(input: {
  userId: string;
  companyId: string;
  vehicleId: string;
}) {
  await requireApprovedVendor(input);
  const row = await getVehicleForCompany(input.companyId, input.vehicleId);
  return toVehicle(row);
}

export async function listVendorDrivers(input: {
  userId: string;
  companyId: string;
}) {
  await requireApprovedVendor(input);
  const rows = await prisma.driver.findMany({
    where: { companyId: input.companyId },
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(toDriver);
}

export async function createVendorDriver(input: {
  userId: string;
  companyId: string;
  body: unknown;
}) {
  await requireVendorAdmin(input);
  const data = driverBodySchema.parse(input.body);

  if (data.licenseNo) {
    const duplicate = await prisma.driver.findFirst({
      where: {
        companyId: input.companyId,
        licenseNo: data.licenseNo,
      },
    });
    if (duplicate) {
      throw new AppError("A driver with this licence already exists.", {
        statusCode: 409,
        code: "DUPLICATE_LICENSE",
        expose: true,
      });
    }
  }

  const created = await prisma.driver.create({
    data: {
      companyId: input.companyId,
      fullName: data.fullName,
      phone: data.phone,
      licenseNo: data.licenseNo,
      isActive: data.isActive,
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Driver",
    entityId: created.id,
    action: "CREATED",
  });

  return toDriver(created);
}

export async function updateVendorDriver(input: {
  userId: string;
  companyId: string;
  driverId: string;
  body: unknown;
}) {
  await requireVendorAdmin(input);
  const patch = driverUpdateSchema.parse(input.body);
  await getDriverForCompany(input.companyId, input.driverId);

  if (patch.licenseNo) {
    const duplicate = await prisma.driver.findFirst({
      where: {
        companyId: input.companyId,
        licenseNo: patch.licenseNo,
        NOT: { id: input.driverId },
      },
    });
    if (duplicate) {
      throw new AppError("A driver with this licence already exists.", {
        statusCode: 409,
        code: "DUPLICATE_LICENSE",
        expose: true,
      });
    }
  }

  const updated = await prisma.driver.update({
    where: { id: input.driverId },
    data: {
      ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
      ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
      ...(patch.licenseNo !== undefined ? { licenseNo: patch.licenseNo } : {}),
      ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
    },
  });

  await logAuditEvent({
    actorUserId: input.userId,
    companyId: input.companyId,
    entityType: "Driver",
    entityId: updated.id,
    action: "UPDATED",
  });

  return toDriver(updated);
}

export async function getVendorDriver(input: {
  userId: string;
  companyId: string;
  driverId: string;
}) {
  await requireApprovedVendor(input);
  const row = await getDriverForCompany(input.companyId, input.driverId);
  return toDriver(row);
}

const REQUIREMENT_VEHICLE_TYPES = new Set<string>([
  "OPEN_BODY",
  "CONTAINER",
  "TRAILER",
  "TANKER",
  "REFRIGERATED",
  "OTHER",
]);

export function fleetVehicleTypesForMatching(
  vehicles: { vehicleType: string | null; isActive: boolean }[],
): RequirementVehicleType[] {
  const types = new Set<RequirementVehicleType>();
  for (const vehicle of vehicles) {
    if (!vehicle.isActive || !vehicle.vehicleType) continue;
    const normalized = vehicle.vehicleType.trim().toUpperCase().replace(/\s+/g, "_");
    if (REQUIREMENT_VEHICLE_TYPES.has(normalized)) {
      types.add(normalized as RequirementVehicleType);
    }
  }
  return [...types];
}
