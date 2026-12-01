import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/api/json-route";
import {
  assertTmsAdminRequest,
  assertTmsAdminRole,
} from "@/lib/tms-admin/auth";
import { getObjectStorage } from "@/lib/storage";
import { AppError } from "@/lib/security/errors";

export async function GET(
  request: Request,
  context: { params: Promise<{ documentId: string }> },
) {
  try {
    const actor = assertTmsAdminRequest(request);
    assertTmsAdminRole(actor);
    const { documentId } = await context.params;
    const document = await prisma.kycDocument.findUnique({
      where: { id: documentId },
    });
    if (!document) {
      throw new AppError("Document not found.", {
        statusCode: 404,
        code: "NOT_FOUND",
        expose: true,
      });
    }
    const storage = getObjectStorage();
    const object = await storage.getObjectStream(document.storageKey);
    return new Response(object.stream, {
      headers: {
        "Content-Type": document.mimeType,
        "Content-Length": String(object.sizeBytes),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
