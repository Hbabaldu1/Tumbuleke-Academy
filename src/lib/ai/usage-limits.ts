import { db } from "@/lib/db";

export async function enforceTutorDailyLimit(userId: string, conversationId?: string) {
  const config = await db.aIConfiguration.findUnique({ where: { key: "default" } });
  if (config && !config.enabled) throw new Error("The AI Tutor is currently disabled.");

  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const [usageCount, conversationCount] = await Promise.all([
    db.aIUsageRecord.count({ where: { userId, createdAt: { gte: start } } }),
    conversationId ? db.aIConversation.count({ where: { id: conversationId, userId } }) : Promise.resolve(1),
  ]);
  if (conversationCount !== 1) throw new Error("Conversation not found or access denied.");
  if (usageCount >= (config?.dailyLimit ?? 30)) throw new Error("Daily AI Tutor usage limit reached.");
}
