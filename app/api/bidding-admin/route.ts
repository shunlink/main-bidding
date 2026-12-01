export const runtime = "nodejs";

import { ensureBindings } from "../../../db/ensure-bindings";
import {
  decideBiddingApplication,
  getBiddingApplication,
  listBiddingApplications,
} from "../../../db/bidding-admin-proxy";
import { requireTmsEmployeeSession } from "../../../db/tms-employee-session";

function message(error: unknown) {
  return error instanceof Error ? error.message : "Unexpected error";
}

function unauthorized(error: unknown) {
  const text = message(error);
  if (text.includes("sign-in") || text.includes("Sign-in")) {
    return Response.json({ error: text }, { status: 401 });
  }
  if (text.includes("Insufficient TMS role")) {
    return Response.json({ error: text }, { status: 403 });
  }
  return Response.json({ error: text }, { status: 400 });
}

export async function GET(request: Request) {
  await ensureBindings();
  try {
    const employee = await requireTmsEmployeeSession(request);
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id) {
      const application = await getBiddingApplication(employee.email, id);
      return Response.json(application);
    }
    const list = await listBiddingApplications(employee.email);
    return Response.json(list);
  } catch (error) {
    return unauthorized(error);
  }
}

export async function POST(request: Request) {
  await ensureBindings();
  try {
    const employee = await requireTmsEmployeeSession(request);
    const body = (await request.json()) as {
      id?: string;
      decision?: "APPROVED" | "REJECTED" | "ADDITIONAL_INFO_REQUESTED";
      reason?: string;
      expectedStatus?: string;
    };
    if (!body.id || !body.decision || !body.expectedStatus) {
      return Response.json({ error: "Missing fields" }, { status: 400 });
    }
    const result = await decideBiddingApplication(employee.email, {
      id: body.id,
      decision: body.decision,
      reason: body.reason,
      expectedStatus: body.expectedStatus,
    });
    return Response.json(result);
  } catch (error) {
    return unauthorized(error);
  }
}
