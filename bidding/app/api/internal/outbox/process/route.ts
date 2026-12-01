import { jsonError, jsonOk } from "@/lib/api/json-route";
import { assertOutboxProcessorRequest } from "@/lib/integration/integration-auth";
import { processOutboxBatch } from "@/lib/integration/outbox-processor";

export async function POST(request: Request) {
  try {
    assertOutboxProcessorRequest(request);
    const result = await processOutboxBatch();
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
