import {
  OnboardingKind,
  PlatformRole,
  PrismaClient,
  RequirementVehicleType,
} from "@prisma/client";
import Decimal from "decimal.js";

import { hashPassword } from "../src/lib/auth/password";
import { ensureCompanyTmsPartySynced } from "../src/lib/integration/ensure-tms-party-sync";
import { getTmsIntegrationConfig } from "../src/lib/env";
import { shouldUpsertPublishedDemoLoad } from "../src/lib/seed/demo-published-load-guard";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "ChangeMeNow123!";

type SeedActorInput = {
  email: string;
  name: string;
  phone: string;
  companyId: string;
  legalName: string;
  tradeName: string;
  kind: OnboardingKind;
  pan: string;
  city: string;
  state: string;
  pincode?: string;
  registeredAddress?: string;
  isGstRegistered?: boolean;
  gstin?: string | null;
  vehicleRegistration?: string;
  extraVehicleRegistrations?: string[];
  driverFullName?: string;
  driverLicenseNo?: string;
};

async function seedApprovedActor(input: SeedActorInput) {
  const now = new Date();
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const user = await prisma.user.upsert({
    where: { email: input.email },
    update: {
      name: input.name,
      phone: input.phone,
      emailVerified: now,
      phoneVerified: now,
      passwordHash,
    },
    create: {
      email: input.email,
      phone: input.phone,
      name: input.name,
      passwordHash,
      emailVerified: now,
      phoneVerified: now,
    },
  });

  const pincode = input.pincode ?? "411001";
  const registeredAddress =
    input.registeredAddress ??
    `${input.tradeName}, Industrial Estate, ${input.city}, ${input.state} ${pincode}`;
  const isGstRegistered = input.isGstRegistered ?? Boolean(input.gstin);
  const gstin = isGstRegistered ? (input.gstin ?? null) : null;

  const company = await prisma.company.upsert({
    where: { id: input.companyId },
    update: {
      legalName: input.legalName,
      tradeName: input.tradeName,
      pan: input.pan,
      gstin,
      isGstRegistered,
      registeredAddress,
      pincode,
      status: "ACTIVE",
      city: input.city,
      state: input.state,
      contactEmail: input.email,
      contactPhone: input.phone,
    },
    create: {
      id: input.companyId,
      legalName: input.legalName,
      tradeName: input.tradeName,
      pan: input.pan,
      gstin,
      isGstRegistered,
      registeredAddress,
      pincode,
      status: "ACTIVE",
      city: input.city,
      state: input.state,
      contactEmail: input.email,
      contactPhone: input.phone,
    },
  });

  await prisma.platformMembership.upsert({
    where: {
      userId_companyId_kind: {
        userId: user.id,
        companyId: company.id,
        kind: input.kind,
      },
    },
    update: { role: PlatformRole.COMPANY_ADMIN, isActive: true },
    create: {
      userId: user.id,
      companyId: company.id,
      kind: input.kind,
      role: PlatformRole.COMPANY_ADMIN,
    },
  });

  const application = await prisma.onboardingApplication.findFirst({
    where: { companyId: company.id, kind: input.kind },
    orderBy: { createdAt: "desc" },
  });

  const onboardingSnapshot = {
    company: {
      legalName: company.legalName,
      tradeName: company.tradeName,
      pan: company.pan,
      gstin: company.gstin,
      isGstRegistered: company.isGstRegistered,
      contactEmail: company.contactEmail,
      contactPhone: company.contactPhone,
      registeredAddress: company.registeredAddress,
      city: company.city,
      state: company.state,
      pincode: company.pincode,
    },
    documents: [],
    vehicles: [],
    drivers: [],
    submittedByUserId: user.id,
    version: 1,
  };

  if (!application) {
    await prisma.onboardingApplication.create({
      data: {
        companyId: company.id,
        kind: input.kind,
        status: "APPROVED",
        submittedAt: now,
        reviewedAt: now,
        snapshot: onboardingSnapshot,
      },
    });
  } else if (application.status !== "APPROVED") {
    await prisma.onboardingApplication.update({
      where: { id: application.id },
      data: {
        status: "APPROVED",
        submittedAt: application.submittedAt ?? now,
        reviewedAt: now,
        snapshot: onboardingSnapshot,
      },
    });
  } else {
    await prisma.onboardingApplication.update({
      where: { id: application.id },
      data: { snapshot: onboardingSnapshot },
    });
  }

  if (input.kind === "VENDOR" && input.vehicleRegistration) {
    const registrations = [
      input.vehicleRegistration,
      ...(input.extraVehicleRegistrations ?? []),
    ];
    for (const registration of registrations) {
      await prisma.vehicle.upsert({
        where: {
          companyId_registration: {
            companyId: company.id,
            registration,
          },
        },
        update: { vehicleType: "OPEN_BODY", isActive: true },
        create: {
          companyId: company.id,
          registration,
          vehicleType: "OPEN_BODY",
          isActive: true,
        },
      });
    }

    const driverName = input.driverFullName ?? "Seed Fleet Driver";
    const licenseNo =
      input.driverLicenseNo ?? `DL-SEED-${input.companyId.slice(-4)}`;
    const existingDriver = await prisma.driver.findFirst({
      where: { companyId: company.id, licenseNo },
    });
    if (!existingDriver) {
      await prisma.driver.create({
        data: {
          companyId: company.id,
          fullName: driverName,
          phone: input.phone,
          licenseNo,
          isActive: true,
        },
      });
    } else {
      await prisma.driver.update({
        where: { id: existingDriver.id },
        data: { fullName: driverName, phone: input.phone, isActive: true },
      });
    }
  }

  return { user, company };
}

async function seedPublishedDemoLoad(input: {
  clientCompanyId: string;
  createdByUserId: string;
  pricingPolicyVersionId: string;
}) {
  const requirementId = "seed-demo-published-requirement";
  const markupRate = new Decimal("0.10");
  const now = new Date();

  const existing = await prisma.loadRequirement.findUnique({
    where: { id: requirementId },
  });

  const resetDemoLoad = process.env.SEED_RESET_DEMO_LOAD === "true";
  if (
    existing &&
    !shouldUpsertPublishedDemoLoad(
      {
        status: existing.status,
        awardedBidId: existing.awardedBidId,
      },
      { resetDemoLoad },
    )
  ) {
    return existing;
  }

  const routeDetails = {
    pickup: {
      label: "Chakan industrial area",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
    },
    destination: {
      label: "Oragadam SIPCOT",
      city: "Chennai",
      state: "Tamil Nadu",
      pincode: "600001",
    },
  };

  const timing = {
    pickupAt: "2026-12-15T06:00:00.000Z",
    deliveryBy: "2026-12-16T18:00:00.000Z",
  };

  await prisma.loadRequirement.upsert({
    where: { id: requirementId },
    update: {
      status: "PUBLISHED",
      publishedAt: now,
      pricingPolicyVersionId: input.pricingPolicyVersionId,
      clientCompanyId: input.clientCompanyId,
      createdByUserId: input.createdByUserId,
    },
    create: {
      id: requirementId,
      clientCompanyId: input.clientCompanyId,
      createdByUserId: input.createdByUserId,
      status: "PUBLISHED",
      publishedAt: now,
      pricingPolicyVersionId: input.pricingPolicyVersionId,
      title: "Demo: Pune to Chennai steel coils",
      originSummary: "Pune · Maharashtra",
      destinationSummary: "Chennai · Tamil Nadu",
      routeDetails,
      timing,
      materialDescription: "HR coils, palletized and strapped for demo bidding",
      quantity: new Decimal("24"),
      quantityUnit: "MT",
      vehicleType: RequirementVehicleType.OPEN_BODY,
      vehicleRequirements: "32 ft open body, tarpaulin",
      clientBudgetAmount: new Decimal("75000"),
      singleTruck: true,
    },
  });

  await prisma.requirementPricingSnapshot.upsert({
    where: { loadRequirementId: requirementId },
    update: {
      pricingPolicyVersionId: input.pricingPolicyVersionId,
      markupRate,
    },
    create: {
      loadRequirementId: requirementId,
      pricingPolicyVersionId: input.pricingPolicyVersionId,
      markupRate,
      currencyCode: "INR",
    },
  });

  return prisma.loadRequirement.findUniqueOrThrow({
    where: { id: requirementId },
  });
}

async function main() {
  const operatorEmail = "operator@example.com";
  const operatorPassword = DEMO_PASSWORD;

  const operator = await prisma.user.upsert({
    where: { email: operatorEmail },
    update: {},
    create: {
      email: operatorEmail,
      name: "Platform Operator",
      passwordHash: await hashPassword(operatorPassword),
    },
  });

  const platformCompany = await prisma.company.upsert({
    where: { id: "seed-platform-company" },
    update: {},
    create: {
      id: "seed-platform-company",
      legalName: "ShunLink Platform Operations",
      status: "ACTIVE",
    },
  });

  await prisma.platformMembership.upsert({
    where: {
      userId_companyId_kind: {
        userId: operator.id,
        companyId: platformCompany.id,
        kind: "CLIENT",
      },
    },
    update: { role: PlatformRole.PLATFORM_OPERATOR, isActive: true },
    create: {
      userId: operator.id,
      companyId: platformCompany.id,
      kind: "CLIENT",
      role: PlatformRole.PLATFORM_OPERATOR,
    },
  });

  const pricingPolicy = await prisma.pricingPolicyVersion.upsert({
    where: { id: "seed-pricing-v1" },
    update: { markupRate: new Decimal("0.10") },
    create: {
      id: "seed-pricing-v1",
      versionLabel: "default-10pct",
      markupRate: new Decimal("0.10"),
      createdById: operator.id,
    },
  });

  const client = await seedApprovedActor({
    email: "client@demo.shunlink.local",
    name: "Demo Client Admin",
    phone: "9876500001",
    companyId: "seed-demo-client-co",
    legalName: "Acme Manufacturing Pvt Ltd",
    tradeName: "Acme Manufacturing",
    kind: "CLIENT",
    pan: "AAACA1234A",
    city: "Pune",
    state: "Maharashtra",
  });

  const houseVendor = await seedApprovedActor({
    email: "house.vendor@demo.shunlink.local",
    name: "Patel's Transport",
    phone: "9876500099",
    companyId: "seed-shunlink-house-vendor",
    legalName: "Patel's Transport Pvt Ltd",
    tradeName: "Patel's Transport Pvt Ltd",
    kind: "VENDOR",
    pan: "AAHCA1234A",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411014",
    registeredAddress:
      "Patel Transport, Hinjawadi Phase 2, Pune, Maharashtra 411014",
    isGstRegistered: true,
    gstin: "27AAHCA1234A1Z5",
    vehicleRegistration: "MH12HOUSE01",
    driverFullName: "House Driver",
    driverLicenseNo: "MH-HOUSE-2026-0001",
  });

  const vendors = [
    {
      email: "vendor1@demo.shunlink.local",
      name: "Vendor One Admin",
      phone: "9876500011",
      companyId: "seed-demo-vendor-co-1",
      legalName: "North Star Logistics Pvt Ltd",
      tradeName: "North Star Logistics",
      pan: "AABCA1234A",
      registration: "MH12SEED01",
    },
    {
      email: "vendor2@demo.shunlink.local",
      name: "Vendor Two Admin",
      phone: "9876500022",
      companyId: "seed-demo-vendor-co-2",
      legalName: "BlueLine Transport Co",
      tradeName: "BlueLine Transport",
      pan: "AACCA1234A",
      registration: "MH12SEED02",
    },
    {
      email: "vendor3@demo.shunlink.local",
      name: "Vendor Three Admin",
      phone: "9876500033",
      companyId: "seed-demo-vendor-co-3",
      legalName: "SwiftHaul Freight Services",
      tradeName: "SwiftHaul",
      pan: "AADCA1234A",
      registration: "MH12SEED03",
    },
    {
      email: "vendor4@demo.shunlink.local",
      name: "Vendor Four Admin",
      phone: "9876500044",
      companyId: "seed-demo-vendor-co-4",
      legalName: "RoadRunner Carriers LLP",
      tradeName: "RoadRunner",
      pan: "AAECA1234A",
      registration: "MH12SEED04",
    },
    {
      email: "vendor5@demo.shunlink.local",
      name: "Vendor Five Admin",
      phone: "9876500055",
      companyId: "seed-demo-vendor-co-5",
      legalName: "GreenWheel Movers Pvt Ltd",
      tradeName: "GreenWheel Movers",
      pan: "AAFCA1234A",
      registration: "MH12SEED05",
    },
    {
      email: "vendor6@demo.shunlink.local",
      name: "Vendor Six Admin",
      phone: "9876500066",
      companyId: "seed-demo-vendor-co-6",
      legalName: "GoldenRoute Express Pvt Ltd",
      tradeName: "GoldenRoute Express",
      pan: "AAGCA1234A",
      registration: "MH12SEED06",
      pincode: "411014",
      registeredAddress:
        "Plot 18, Hinjawadi Phase 2, Rajiv Gandhi Infotech Park, Pune, Maharashtra 411014",
      isGstRegistered: true,
      gstin: "27AAGCA1234A1Z8",
      extraVehicleRegistrations: ["MH14SEED06"],
      driverFullName: "Ramesh Kumar",
      driverLicenseNo: "MH-SEED-2026-0006",
    },
  ] as const;

  for (const vendor of vendors) {
    await seedApprovedActor({
      email: vendor.email,
      name: vendor.name,
      phone: vendor.phone,
      companyId: vendor.companyId,
      legalName: vendor.legalName,
      tradeName: vendor.tradeName,
      kind: "VENDOR",
      pan: vendor.pan,
      city: "Pune",
      state: "Maharashtra",
      pincode: "pincode" in vendor ? vendor.pincode : undefined,
      registeredAddress:
        "registeredAddress" in vendor ? vendor.registeredAddress : undefined,
      isGstRegistered:
        "isGstRegistered" in vendor ? vendor.isGstRegistered : undefined,
      gstin: "gstin" in vendor ? vendor.gstin : undefined,
      vehicleRegistration: vendor.registration,
      extraVehicleRegistrations:
        "extraVehicleRegistrations" in vendor
          ? [...vendor.extraVehicleRegistrations]
          : undefined,
      driverFullName: "driverFullName" in vendor ? vendor.driverFullName : undefined,
      driverLicenseNo:
        "driverLicenseNo" in vendor ? vendor.driverLicenseNo : undefined,
    });
  }

  await seedPublishedDemoLoad({
    clientCompanyId: client.company.id,
    createdByUserId: client.user.id,
    pricingPolicyVersionId: pricingPolicy.id,
  });

  if (getTmsIntegrationConfig()) {
    console.log("\nSyncing demo client and vendors to TMS (onboarding-approved)...");
    await ensureCompanyTmsPartySynced(client.company.id, "CLIENT");
    for (const vendor of vendors) {
      await ensureCompanyTmsPartySynced(vendor.companyId, "VENDOR");
    }
  } else {
    console.log(
      "\n(TMS integration env not set — skip party sync; set TMS_INTEGRATION_BASE_URL + secret and re-seed or open Assigned trips to auto-sync.)",
    );
  }

  console.log("Seed complete.\n");
  console.log("Platform operator:", operatorEmail, "/", operatorPassword);
  console.log("\nDemo client (publish loads, compare bids, award):");
  console.log("  client@demo.shunlink.local /", DEMO_PASSWORD);
  console.log("  Company id:", client.company.id);
  console.log("\nHouse vendor (opening bids — set BIDDING_HOUSE_VENDOR_COMPANY_ID):");
  console.log("  house.vendor@demo.shunlink.local /", DEMO_PASSWORD);
  console.log("  Company id:", houseVendor.company.id);
  console.log("\nDemo vendors (discover loads, bid, negotiate) — same password:");
  for (const vendor of vendors) {
    console.log(`  ${vendor.email}  (${vendor.tradeName})`);
  }
  console.log("\nPublished demo requirement id: seed-demo-published-requirement");
  console.log("\nNew vendor (full GST + address + 2 vehicles):");
  console.log("  vendor6@demo.shunlink.local /", DEMO_PASSWORD);
  console.log("  GoldenRoute Express — company id: seed-demo-vendor-co-6");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
