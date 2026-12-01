export const runtime = "nodejs";

import { ensureBindings } from "../../../../../db/ensure-bindings";
import { getBiddingRequirement } from "../../../../../db/bidding-admin-proxy";
import { requireTmsEmployeeSession } from "../../../../../db/tms-employee-session";

function unauthorized(error: unknown) {
  const text = error instanceof Error ? error.message : "Unexpected error";
  if (text.includes("sign-in") || text.includes("Sign-in")) {
    return Response.json({ error: text }, { status: 401 });
  }
  if (text.includes("Insufficient TMS role")) {
    return Response.json({ error: text }, { status: 403 });
  }
  return Response.json({ error: text }, { status: 400 });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  await ensureBindings();
  try {
    const employee = await requireTmsEmployeeSession(request);
    const { id } = await context.params;
    const result = await getBiddingRequirement(employee.email, id);
    return Response.json(result);
  } catch (error) {
    const text = error instanceof Error ? error.message : "";
    if (text.includes("not found") || text.includes("Not found")) {
      return Response.json({ error: text }, { status: 404 });
    }
    return unauthorized(error);
  }
}
