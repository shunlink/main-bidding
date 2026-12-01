import { jsonError, jsonOk } from "@/lib/api/json-route";
import { assertOutboxProcessorRequest } from "@/lib/integration/integration-auth";
import { getOutboxQueueMetrics } from "@/lib/integration/outbox-processor";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    assertOutboxProcessorRequest(request);
    const metrics = await getOutboxQueueMetrics();
    const needsAttention = metrics.failed > 0;
    return jsonOk(
      {
        status: needsAttention ? "degraded" : "ok",
        outbox: metrics,
      },
      { status: needsAttention ? 503 : 200 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
