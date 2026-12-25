ALTER TABLE "AIUsageRecord" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'COMPLETED';
CREATE INDEX "AIUsageRecord_status_createdAt_idx" ON "AIUsageRecord"("status", "createdAt");
