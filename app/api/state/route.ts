export const runtime = "nodejs";

import { ensureBindings } from "../../../db/ensure-bindings";
import {
  acceptQuote, addQuote, addTripCharge, advanceTrip, approveTripCharge, createComplianceRecord,
  createCustomer, createIndent, createMailThread, createTripException, getCoreState, markMailRead,
  markPaid, resolveTripException, sendMailMessage, updateInvoiceStatus, updateMailThread, updateSettlementStatus,
} from "../../../db/core";

function message(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected error";
}

export async function GET() {
  await ensureBindings();
  try {
    return Response.json(await getCoreState());
  } catch (error) {
    return Response.json({ error: message(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await ensureBindings();
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const action = String(payload.action || "");
    let result: unknown = null;
    if (action === "createIndent") result = await createIndent(payload);
    else if (action === "addQuote") result = await addQuote(payload);
    else if (action === "acceptQuote") result = await acceptQuote(payload);
    else if (action === "advanceTrip") result = await advanceTrip(payload);
    else if (action === "markPaid") result = await markPaid(payload);
    else if (action === "createCustomer") result = await createCustomer(payload);
    else if (action === "createTripException") result = await createTripException(payload);
    else if (action === "resolveTripException") result = await resolveTripException(payload);
    else if (action === "addTripCharge") result = await addTripCharge(payload);
    else if (action === "approveTripCharge") result = await approveTripCharge(payload);
    else if (action === "updateInvoiceStatus") result = await updateInvoiceStatus(payload);
    else if (action === "updateSettlementStatus") result = await updateSettlementStatus(payload);
    else if (action === "createComplianceRecord") result = await createComplianceRecord(payload);
    else if (action === "createMailThread") result = await createMailThread(payload);
    else if (action === "sendMailMessage") result = await sendMailMessage(payload);
    else if (action === "updateMailThread") result = await updateMailThread(payload);
    else if (action === "markMailRead") result = await markMailRead(payload);
    else return Response.json({ error: "Unknown action" }, { status: 400 });
    return Response.json({ ok: true, result });
  } catch (error) {
    return Response.json({ error: message(error) }, { status: 400 });
  }
}
