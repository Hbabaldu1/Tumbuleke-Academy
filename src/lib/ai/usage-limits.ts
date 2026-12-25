import { db } from "@/lib/db";
import { consumeIdentifierRateLimit, consumeRateLimits } from "@/lib/rate-limit";

export async function enforceTutorUsageLimits(userId: string, ip: string, conversationId?: string) {
  const config = await db.aIConfiguration.findUnique({ where: { key: "default" } });
  if (config && !config.enabled) throw new Error("The AI Tutor is currently disabled.");

  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const monthStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  const nextMonth = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const [dailyCount, monthlyCount, conversationCount] = await Promise.all([
    db.aIUsageRecord.count({ where: { userId, createdAt: { gte: start } } }),
    db.aIUsageRecord.count({ where: { userId, createdAt: { gte: monthStart } } }),
    conversationId ? db.aIConversation.count({ where: { id: conversationId, userId } }) : Promise.resolve(1),
  ]);
  if (conversationCount !== 1) throw new Error("Conversation not found or access denied.");
  const dailyLimit = config?.dailyLimit ?? Number(process.env.GEMINI_DAILY_LIMIT ?? 30);
  const monthlyLimit = config?.monthlyLimit ?? Number(process.env.GEMINI_MONTHLY_LIMIT ?? 300);
  const requestsPerMinute = config?.requestsPerMinute ?? Number(process.env.GEMINI_REQUESTS_PER_MINUTE ?? 6);
  if (dailyCount >= dailyLimit || !await consumeIdentifierRateLimit("ai-tutor-daily", userId, dailyLimit, 24 * 60 * 60 * 1000)) throw new Error("Daily AI Tutor usage limit reached.");
  if (monthlyCount >= monthlyLimit || !await consumeIdentifierRateLimit("ai-tutor-monthly", userId, monthlyLimit, nextMonth.getTime() - Date.now())) throw new Error("Monthly AI Tutor usage limit reached.");
  if (!await consumeRateLimits("ai-tutor-minute", userId, ip, requestsPerMinute, 60 * 1000)) throw new Error("AI Tutor request limit reached. Wait a minute and try again.");
  return config;
}
