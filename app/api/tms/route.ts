export const runtime = "nodejs";

import { ensureBindings } from "../../../db/ensure-bindings";
import {
  addTmsDocument,
  addTmsTripExpense,
  advanceTmsTrip,
  auditTmsSupplierBill,
  createTmsClient,
  createTmsClientInvoice,
  createTmsException,
  createTmsIndent,
  createTmsSupplier,
  createTmsVehicle,
  getTransporterTmsState,
  placeTmsVehicle,
  recordTmsPayment,
  resolveTmsException,
  submitTmsSupplierBill,
} from "../../../db/transporter-tms";
import { env } from "../../../db/cloudflare-env";
import {
  addFleetCost,
  addVendorBid,
  approveSalesQuote,
  awardVendorBid,
  convertQuoteToIndent,
  createBranch,
  createDriver,
  createEximJob,
  createLtlConsignment,
  createSalesQuote,
  createTmsUser,
  createVendorRfq,
  decideApproval,
  getTmsEnterpriseState,
  getUploadedFile,
  issueLrDocument,
  queueIntegrationJob,
  recordTrackingPing,
  registerUploadedFile,
  updateTmsAlert,
} from "../../../db/tms-enterprise";
import {
  actOnTrackingAlert,
  assignTripContext,
  assignDriverToTrip,
  addDriverLedgerEntry,
  addFastagEntry,
  addFuelEntry,
  addMaintenanceRecord,
  allocateVoucher,
  approveVoucher,
  createAdjustmentNote,
  createBatchInvoice,
  createCostCentre,
  createDriverTask,
  createPortalAccount,
  createPublicTrackingLink,
  createRateCard,
  createReportSchedule,
  createVoucher,
  getTmsAdvancedState,
  recordInvoiceIrn,
  recordSmartTrackingPing,
  completeDriverTask,
  updateBranchHierarchy,
  updateRolePermission,
  upsertDriverProfile,
  upsertTrackingRule,
  upsertVehicleProfile,
} from "../../../db/tms-advanced";

function message(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected error";
}

export async function GET(request: Request) {
  await ensureBindings();
  try {
    const assetId = new URL(request.url).searchParams.get("file");
    if (assetId) {
      const asset = await getUploadedFile(assetId);
      if (!asset) return Response.json({ error: "File not found" }, { status: 404 });
      const object = await env.FILES.get(String(asset.storage_key));
      if (!object) return Response.json({ error: "Stored file not found" }, { status: 404 });
      const fileName = String(asset.file_name).replace(/[\r\n"]/g, "_");
      return new Response(object.body, { headers: {
        "content-type": String(asset.content_type || "application/octet-stream"),
        "content-length": String(asset.size_bytes),
        "content-disposition": `inline; filename="${fileName}"`,
        "cache-control": "private, max-age=60",
      } });
    }
    const [core, enterprise, advanced] = await Promise.all([getTransporterTmsState(), getTmsEnterpriseState(), getTmsAdvancedState()]);
    return Response.json({ ...core, ...enterprise, ...advanced });
  } catch (error) {
    return Response.json({ error: message(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await ensureBindings();
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File) || file.size === 0) throw new Error("Choose a document to upload");
      if (file.size > 10 * 1024 * 1024) throw new Error("File exceeds the 10 MB limit");
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "document";
      const storageKey = `tms/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;
      await env.FILES.put(storageKey, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });
      try {
        const result = await registerUploadedFile({
          entityType: String(form.get("entityType") || ""), entityId: String(form.get("entityId") || ""),
          documentType: String(form.get("documentType") || ""), documentNumber: String(form.get("documentNumber") || ""),
          fileName: safeName, contentType: file.type || "application/octet-stream", sizeBytes: file.size,
          storageKey, uploadedBy: String(form.get("uploadedBy") || "Operations"),
        });
        return Response.json({ ok: true, result });
      } catch (error) {
        await env.FILES.delete(storageKey);
        throw error;
      }
    }
    const payload = (await request.json()) as Record<string, unknown>;
    const action = String(payload.action || "");
    let result: unknown;
    if (action === "createClient") result = await createTmsClient(payload);
    else if (action === "createSupplier") result = await createTmsSupplier(payload);
    else if (action === "createVehicle") result = await createTmsVehicle(payload);
    else if (action === "createIndent") result = await createTmsIndent(payload);
    else if (action === "placeVehicle") {
      result = await placeTmsVehicle(payload);
      const placement = result as { tripId: string };
      await assignTripContext({ tripId: placement.tripId, branchId: payload.branchId || "BR-HO", costCentreId: payload.costCentreId || "", assignmentSource: "Direct placement", actor: payload.createdBy || "Placement Desk" });
    }
    else if (action === "advanceTrip") result = await advanceTmsTrip(payload);
    else if (action === "addDocument") result = await addTmsDocument(payload);
    else if (action === "createException") result = await createTmsException(payload);
    else if (action === "resolveException") result = await resolveTmsException(payload);
    else if (action === "addTripExpense") result = await addTmsTripExpense(payload);
    else if (action === "createClientInvoice") result = await createTmsClientInvoice(payload);
    else if (action === "submitSupplierBill") result = await submitTmsSupplierBill(payload);
    else if (action === "auditSupplierBill") result = await auditTmsSupplierBill(payload);
    else if (action === "recordPayment") result = await recordTmsPayment(payload);
    else if (action === "createBranch") result = await createBranch(payload);
    else if (action === "createUser") result = await createTmsUser(payload);
    else if (action === "createSalesQuote") result = await createSalesQuote(payload);
    else if (action === "approveSalesQuote") result = await approveSalesQuote(payload);
    else if (action === "convertQuoteToIndent") result = await convertQuoteToIndent(payload);
    else if (action === "createVendorRfq") result = await createVendorRfq(payload);
    else if (action === "addVendorBid") result = await addVendorBid(payload);
    else if (action === "awardVendorBid") result = await awardVendorBid(payload);
    else if (action === "decideApproval") result = await decideApproval(payload);
    else if (action === "issueLr") result = await issueLrDocument(payload);
    else if (action === "recordTrackingPing") result = await recordTrackingPing(payload);
    else if (action === "updateAlert") result = await updateTmsAlert(payload);
    else if (action === "createDriver") result = await createDriver(payload);
    else if (action === "addFleetCost") result = await addFleetCost(payload);
    else if (action === "createLtlConsignment") result = await createLtlConsignment(payload);
    else if (action === "createEximJob") result = await createEximJob(payload);
    else if (action === "queueIntegrationJob") result = await queueIntegrationJob(payload);
    else if (action === "createRateCard") result = await createRateCard(payload);
    else if (action === "createCostCentre") result = await createCostCentre(payload);
    else if (action === "updateBranchHierarchy") result = await updateBranchHierarchy(payload);
    else if (action === "createBatchInvoice") result = await createBatchInvoice(payload);
    else if (action === "recordInvoiceIrn") result = await recordInvoiceIrn(payload);
    else if (action === "createAdjustmentNote") result = await createAdjustmentNote(payload);
    else if (action === "createVoucher") result = await createVoucher(payload);
    else if (action === "approveVoucher") result = await approveVoucher(payload);
    else if (action === "allocateVoucher") result = await allocateVoucher(payload);
    else if (action === "updateDriverProfile") result = await upsertDriverProfile(payload);
    else if (action === "addDriverLedgerEntry") result = await addDriverLedgerEntry(payload);
    else if (action === "assignDriverToTrip") result = await assignDriverToTrip(payload);
    else if (action === "createDriverTask") result = await createDriverTask(payload);
    else if (action === "completeDriverTask") result = await completeDriverTask(payload);
    else if (action === "updateVehicleProfile") result = await upsertVehicleProfile(payload);
    else if (action === "addFuelEntry") result = await addFuelEntry(payload);
    else if (action === "addFastagEntry") result = await addFastagEntry(payload);
    else if (action === "addMaintenanceRecord") result = await addMaintenanceRecord(payload);
    else if (action === "configureTracking") result = await upsertTrackingRule(payload);
    else if (action === "recordSmartTrackingPing") result = await recordSmartTrackingPing(payload);
    else if (action === "actOnTrackingAlert") result = await actOnTrackingAlert(payload);
    else if (action === "createPublicTrackingLink") result = await createPublicTrackingLink(payload);
    else if (action === "createPortalAccount") result = await createPortalAccount(payload);
    else if (action === "updateRolePermission") result = await updateRolePermission(payload);
    else if (action === "createReportSchedule") result = await createReportSchedule(payload);
    else return Response.json({ error: "Unknown action" }, { status: 400 });
    return Response.json({ ok: true, result });
  } catch (error) {
    return Response.json({ error: message(error) }, { status: 400 });
  }
}
