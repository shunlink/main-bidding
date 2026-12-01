import { auth } from "@/lib/auth";
import { jsonError } from "@/lib/api/json-route";
import { requireUserId } from "@/lib/authorization/membership";
import { assertKycDocumentAccess } from "@/lib/kyc/document-access";
import { prisma } from "@/lib/db";
import { getObjectStorage } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ documentId: string }> },
) {
  try {
    const session = await auth();
    const userId = await requireUserId(session?.user?.id);
    const { documentId } = await context.params;
    const access = await assertKycDocumentAccess({ userId, documentId });
    const document = await prisma.kycDocument.findUniqueOrThrow({
      where: { id: documentId },
      select: { mimeType: true, originalFileName: true },
    });
    const storage = getObjectStorage();
    const object = await storage.getObjectStream(access.storageKey);
    return new Response(object.stream, {
      headers: {
        "Content-Type": document.mimeType,
        "Content-Disposition": `attachment; filename="${document.originalFileName.replace(/"/g, "")}"`,
        "Content-Length": String(object.sizeBytes),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
