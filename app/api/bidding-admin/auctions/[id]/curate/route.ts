export const runtime = "nodejs";

import { ensureBindings } from "../../../../../../db/ensure-bindings";
import { curateBiddingAuction } from "../../../../../../db/bidding-admin-proxy";
import { requireTmsEmployeeSession } from "../../../../../../db/tms-employee-session";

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

export async function POST(request: Request, context: RouteContext) {
  await ensureBindings();
  try {
    const employee = await requireTmsEmployeeSession(request);
    const { id } = await context.params;
    const quotes = (await request.json()) as Array<{
      vendorCompanyId: string;
      vendorPrice: number;
      clientPrice: number;
    }>;
    const result = await curateBiddingAuction(employee.email, id, quotes);
    return Response.json(result);
  } catch (error) {
    return unauthorized(error);
  }
}
