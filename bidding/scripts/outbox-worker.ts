import { getOutboxProcessorConfig } from "../src/lib/env";
import { processOutboxBatch } from "../src/lib/integration/outbox-processor";
import { prisma } from "../src/lib/db";

const config = getOutboxProcessorConfig();
let stopping = false;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runLoop(): Promise<void> {
  while (!stopping) {
    try {
      const result = await processOutboxBatch();
      if (result.processed > 0 || result.errors.length > 0) {
        console.log(JSON.stringify({ at: new Date().toISOString(), ...result }));
      }
      if (result.failed > 0 || result.errors.length > 0) {
        console.error(
          JSON.stringify({
            level: "error",
            message: "Outbox batch had failures",
            result,
          }),
        );
      }
    } catch (error) {
      console.error(
        JSON.stringify({
          level: "error",
          message: error instanceof Error ? error.message : "Worker loop error",
        }),
      );
    }
    await sleep(config.pollIntervalMs);
  }
}

function shutdown(): void {
  stopping = true;
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log(
  JSON.stringify({
    message: "Outbox worker started",
    pollIntervalMs: config.pollIntervalMs,
    maxRetries: config.maxRetries,
    processingLeaseMs: config.processingLeaseMs,
  }),
);

try {
  await runLoop();
} finally {
  await prisma.$disconnect();
}
