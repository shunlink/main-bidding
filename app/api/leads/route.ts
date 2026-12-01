import { createLead } from "../../../db/core";
import { ensureBindings } from "../../../db/ensure-bindings";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await ensureBindings();
  try {
    const type = request.headers.get("content-type") || "";
    if (!type.includes("application/json")) return Response.json({ error: "Unsupported request" }, { status: 415 });
    const payload = await request.json() as Record<string, unknown>;
    const result = await createLead(payload);
    return Response.json({ ok: true, result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save your request";
    return Response.json({ error: message }, { status: 400 });
  }
}
