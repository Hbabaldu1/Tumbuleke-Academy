import { db } from "@/lib/db";
import { buildTutorContext } from "./context-builder";
import { generateTutorResponse } from "./gemini";
import { buildTutorSystemInstruction, type TutorMode } from "./tutor-prompts";
import { enforceTutorDailyLimit } from "./usage-limits";

export async function sendTutorMessage(input: { userId: string; conversationId?: string; courseId?: string; mode: TutorMode; message: string }) {
  if (input.message.trim().length < 1 || input.message.length > 4000) throw new Error("Message must contain 1 to 4000 characters.");

  let conversationId = input.conversationId;
  if (conversationId) {
    const conversation = await db.aIConversation.findFirst({ where: { id: conversationId, userId: input.userId } });
    if (!conversation) throw new Error("Conversation not found or access denied.");
  } else {
    if (input.courseId) {
      const authorized = await db.courseEnrollment.findFirst({ where: { userId: input.userId, courseId: input.courseId, status: { in: ["ACTIVE", "COMPLETED"] } } });
      if (!authorized) throw new Error("Course access denied.");
    }
    const conversation = await db.aIConversation.create({ data: { userId: input.userId, courseId: input.courseId ?? null, title: input.message.slice(0, 80), mode: input.mode } });
    conversationId = conversation.id;
  }

  await enforceTutorDailyLimit(input.userId, conversationId);

  const [context, history] = await Promise.all([
    buildTutorContext(input.userId, input.courseId),
    db.aIMessage.findMany({ where: { conversationId }, orderBy: { createdAt: "asc" }, take: 12 }),
  ]);
  await db.aIMessage.create({ data: { conversationId, role: "USER", content: input.message } });

  const historyText = history.map((item) => `${item.role}: ${item.content}`).join("\n");
  const systemInstruction = buildTutorSystemInstruction(input.mode);
  const result = await generateTutorResponse(systemInstruction, `${context}\n\nRECENT CONVERSATION:\n${historyText}\nUSER: ${input.message}`);

  await db.$transaction([
    db.aIMessage.create({ data: { conversationId, role: "ASSISTANT", content: result.text, model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash", promptTokens: result.promptTokens, outputTokens: result.outputTokens } }),
    db.aIUsageRecord.create({ data: { userId: input.userId, conversationId, model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash", promptTokens: result.promptTokens, outputTokens: result.outputTokens } }),
    db.studentLearningActivity.create({ data: { userId: input.userId, courseId: input.courseId ?? null, type: "TOPIC_DISCUSSED", topic: input.message.slice(0, 200) } }),
    db.aIConversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);

  return { conversationId, text: result.text, promptTokens: result.promptTokens, outputTokens: result.outputTokens };
}
