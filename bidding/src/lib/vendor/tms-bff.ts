import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { getTmsIntegrationConfig } from "@/lib/env";
import { ensureCompanyTmsPartySynced } from "@/lib/integration/ensure-tms-party-sync";
import {
  getVendorPaymentsSummary,
  getVendorTripDetail,
  getVendorTripTracking,
  getVendorTrips,
  postVendorTripAdvance,
  postVendorTripPod,
} from "@/lib/integration/tms-http-client";
import { AppError } from "@/lib/security/errors";

async function requireVendorTmsLinked(userId: string, companyId: string) {
  await requireCompanyAccess({
    userId,
    companyId,
    kind: "VENDOR",
  });

  if (!getTmsIntegrationConfig()) {
    throw new AppError("TMS execution is not configured in this environment.", {
      statusCode: 503,
      code: "TMS_NOT_CONFIGURED",
      expose: true,
    });
  }

  let company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { tmsVendorId: true, status: true },
  });

  if (!company?.tmsVendorId) {
    const synced = await ensureCompanyTmsPartySynced(companyId, "VENDOR");
    if (synced?.tmsVendorId) {
      company = { tmsVendorId: synced.tmsVendorId, status: company?.status ?? "ACTIVE" };
    }
  }

  if (!company?.tmsVendorId) {
    throw new AppError(
      "Your carrier profile is not synced to operations yet. Ensure onboarding is approved and TMS integration is configured, then try again.",
      {
        statusCode: 503,
        code: "VENDOR_NOT_TMS_SYNCED",
        expose: true,
      },
    );
  }

  return company;
}

export async function vendorTmsTrips(input: {
  userId: string;
  companyId: string;
  status?: string;
  cursor?: string;
  limit?: number;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const result = await getVendorTrips(input.companyId, {
    status: input.status,
    cursor: input.cursor,
    limit: input.limit,
  });
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function vendorTmsTripDetail(input: {
  userId: string;
  companyId: string;
  tripId: string;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const result = await getVendorTripDetail(input.tripId, input.companyId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function vendorTmsTripTracking(input: {
  userId: string;
  companyId: string;
  tripId: string;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const result = await getVendorTripTracking(input.tripId, input.companyId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function vendorTmsRequestAdvance(input: {
  userId: string;
  companyId: string;
  tripId: string;
  amount: number;
  remarks?: string;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const biddingUser = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { email: true },
  });
  const result = await postVendorTripAdvance(input.tripId, input.companyId, {
    amount: input.amount,
    remarks: input.remarks,
    requestedByEmail: biddingUser?.email ?? null,
  });
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function vendorTmsUploadPod(input: {
  userId: string;
  companyId: string;
  tripId: string;
  formData: FormData;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const result = await postVendorTripPod(
    input.tripId,
    input.companyId,
    input.formData,
  );
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function vendorTmsPaymentsSummary(input: {
  userId: string;
  companyId: string;
}) {
  await requireVendorTmsLinked(input.userId, input.companyId);
  const result = await getVendorPaymentsSummary(input.companyId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}
