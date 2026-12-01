import { KycDocumentType } from "@prisma/client";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { uploadKycDocument } from "@/lib/onboarding/service";
import { AppError } from "@/lib/security/errors";

const documentTypeSchema = z.nativeEnum(KycDocumentType);

export async function POST(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const { companyId } = await context.params;
    const form = await request.formData();
    const file = form.get("file");
    const documentTypeParsed = documentTypeSchema.safeParse(
      String(form.get("documentType") ?? ""),
    );
    if (!documentTypeParsed.success) {
      throw new AppError("Select a valid document type.", {
        statusCode: 400,
        code: "INVALID_DOCUMENT_TYPE",
        expose: true,
      });
    }
    if (!(file instanceof File)) {
      throw new AppError("Choose a file to upload.", {
        statusCode: 400,
        code: "FILE_REQUIRED",
        expose: true,
      });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadKycDocument({
      userId,
      companyId,
      documentType: documentTypeParsed.data,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: buffer.length,
      buffer,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
