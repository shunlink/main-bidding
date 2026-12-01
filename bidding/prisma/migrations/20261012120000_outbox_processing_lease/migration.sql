-- AlterTable
ALTER TABLE "OutboxEvent" ADD COLUMN "processingStartedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "OutboxEvent_status_processingStartedAt_idx" ON "OutboxEvent"("status", "processingStartedAt");
