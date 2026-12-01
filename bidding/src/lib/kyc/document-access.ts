import { AppError } from "@/lib/security/errors";
import { prisma } from "@/lib/db";
import { requireCompanyAccess } from "@/lib/authorization/membership";

/**
 * KYC files must be served through authenticated, audited download routes
 * that resolve `storageKey` to private object storage — never public URLs.
 */
export async function assertKycDocumentAccess(input: {
  userId: string;
  documentId: string;
}): Promise<{ storageKey: string; companyId: string }> {
  const document = await prisma.kycDocument.findUnique({
    where: { id: input.documentId },
    select: { id: true, companyId: true, storageKey: true },
  });

  if (!document) {
    throw new AppError("Document not found.", {
      statusCode: 404,
      code: "NOT_FOUND",
      expose: true,
    });
  }

  await requireCompanyAccess({
    userId: input.userId,
    companyId: document.companyId,
  });

  return { storageKey: document.storageKey, companyId: document.companyId };
}
