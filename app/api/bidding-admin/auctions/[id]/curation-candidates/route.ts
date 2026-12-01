export const runtime = "nodejs";

import { ensureBindings } from "../../../../../../db/ensure-bindings";
import { getBiddingCurationCandidates } from "../../../../../../db/bidding-admin-proxy";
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

export async function GET(request: Request, context: RouteContext) {
  await ensureBindings();
  try {
    const employee = await requireTmsEmployeeSession(request);
    const { id } = await context.params;
    const url = new URL(request.url);
    const q = url.searchParams.get("q") ?? undefined;
    const sort = url.searchParams.get("sort") ?? undefined;
    const result = await getBiddingCurationCandidates(employee.email, id, {
      q,
      sort,
    });
    return Response.json(result);
  } catch (error) {
    return unauthorized(error);
  }
}
