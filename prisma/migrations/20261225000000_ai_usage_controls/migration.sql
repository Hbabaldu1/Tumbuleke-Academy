ALTER TABLE "AIConfiguration" ADD COLUMN "monthlyLimit" INTEGER NOT NULL DEFAULT 300;
ALTER TABLE "AIConfiguration" ADD COLUMN "requestsPerMinute" INTEGER NOT NULL DEFAULT 6;
ALTER TABLE "AIConfiguration" ADD COLUMN "systemInstruction" TEXT;
