import { requireCompanyAccess } from "@/lib/authorization/membership";
import { prisma } from "@/lib/db";
import { getTmsIntegrationConfig } from "@/lib/env";
import { ensureCompanyTmsPartySynced } from "@/lib/integration/ensure-tms-party-sync";
import { getClientInvoices, getClientInvoiceDetail, getClientInvoicePdf, getClientPayments } from "@/lib/integration/tms-http-client";
import { AppError } from "@/lib/security/errors";

async function requireClientTmsLinked(userId: string, companyId: string) {
  await requireCompanyAccess({
    userId,
    companyId,
    kind: "CLIENT",
  });

  if (!getTmsIntegrationConfig()) {
    throw new AppError("TMS billing is not configured in this environment.", {
      statusCode: 503,
      code: "TMS_NOT_CONFIGURED",
      expose: true,
    });
  }

  let company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { tmsClientId: true, status: true },
  });

  if (!company?.tmsClientId) {
    const synced = await ensureCompanyTmsPartySynced(companyId, "CLIENT");
    if (synced?.tmsClientId) {
      company = { tmsClientId: synced.tmsClientId, status: company?.status ?? "ACTIVE" };
    }
  }

  if (!company?.tmsClientId) {
    throw new AppError(
      "Your shipper profile is not synced to operations yet. Complete onboarding and TMS integration, then try again.",
      {
        statusCode: 503,
        code: "CLIENT_NOT_TMS_SYNCED",
        expose: true,
      },
    );
  }

  return company;
}

export async function clientTmsInvoices(input: { userId: string; companyId: string }) {
  await requireClientTmsLinked(input.userId, input.companyId);
  const result = await getClientInvoices(input.companyId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function clientTmsInvoiceDetail(input: {
  userId: string;
  companyId: string;
  invoiceId: string;
}) {
  await requireClientTmsLinked(input.userId, input.companyId);
  const result = await getClientInvoiceDetail(input.companyId, input.invoiceId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function clientTmsInvoicePdf(input: {
  userId: string;
  companyId: string;
  invoiceId: string;
}): Promise<{ pdf: ArrayBuffer; invoiceNumber: string }> {
  await requireClientTmsLinked(input.userId, input.companyId);
  const result = await getClientInvoicePdf(input.companyId, input.invoiceId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}

export async function clientTmsPayments(input: { userId: string; companyId: string }) {
  await requireClientTmsLinked(input.userId, input.companyId);
  const result = await getClientPayments(input.companyId);
  if (!result.ok) {
    throw new AppError(result.error.message, {
      statusCode: result.error.status >= 400 ? result.error.status : 502,
      code: result.error.code ?? "TMS_ERROR",
      expose: true,
    });
  }
  return result.data;
}
