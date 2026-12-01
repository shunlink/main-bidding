import { jsonError, jsonOk } from "@/lib/api/json-route";
import { requireRouteSession } from "@/lib/client-requirements/route-context";
import {
  clientTmsInvoiceDetail,
  clientTmsInvoicePdf,
  clientTmsInvoices,
} from "@/lib/client/tms-bff";

export async function GET(
  request: Request,
  context: { params: Promise<{ companyId: string }> },
) {
  try {
    const { userId } = await requireRouteSession();
    const { companyId } = await context.params;
    const url = new URL(request.url);
    const invoiceId = url.searchParams.get("invoiceId")?.trim() || null;
    const format = url.searchParams.get("format")?.trim().toLowerCase() || null;

    if (invoiceId && format === "pdf") {
      const { pdf, invoiceNumber } = await clientTmsInvoicePdf({
        userId,
        companyId,
        invoiceId,
      });
      const safeName = invoiceNumber.replace(/[^a-zA-Z0-9._-]/g, "_");
      return new Response(pdf, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${safeName}.pdf"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    if (invoiceId) {
      const data = await clientTmsInvoiceDetail({ userId, companyId, invoiceId });
      return jsonOk(data);
    }

    const data = await clientTmsInvoices({ userId, companyId });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}
