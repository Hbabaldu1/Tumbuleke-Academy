import { db } from "@/lib/db";
import { buildTutorContext } from "./context-builder";
import { generateTutorResponse, generateTutorResponseStream } from "./gemini";
import { buildTutorSystemInstruction, type TutorMode } from "./tutor-prompts";
import { enforceTutorUsageLimits } from "./usage-limits";

type TutorInput = { userId: string; ip: string; conversationId?: string; courseId?: string; mode: TutorMode; message: string };

async function prepareTutorMessage(input: TutorInput) {
  if (input.message.trim().length < 1 || input.message.length > 4000) throw new Error("Message must contain 1 to 4000 characters.");

  let conversationId = input.conversationId;
  let selectedCourseId = input.courseId;
  let conversationTitle = input.message.slice(0, 80);
  if (conversationId) {
    const conversation = await db.aIConversation.findFirst({ where: { id: conversationId, userId: input.userId }, select: { id: true, courseId: true, title: true } });
    if (!conversation) throw new Error("Conversation not found or access denied.");
    if (input.courseId && input.courseId !== conversation.courseId) throw new Error("Conversation course context cannot be changed.");
    selectedCourseId = conversation.courseId ?? undefined;
    conversationTitle = conversation.title;
  } else {
    if (input.courseId) {
      const authorized = await db.courseEnrollment.findFirst({ where: { userId: input.userId, courseId: input.courseId, status: { in: ["ACTIVE", "COMPLETED"] } } });
      if (!authorized) throw new Error("Course access denied.");
    }
  }

  const config = await enforceTutorUsageLimits(input.userId, input.ip, conversationId);
  if (!conversationId) {
    const conversation = await db.aIConversation.create({ data: { userId: input.userId, courseId: selectedCourseId ?? null, title: conversationTitle, mode: input.mode } });
    conversationId = conversation.id;
  }

  const [context, history] = await Promise.all([
    buildTutorContext(input.userId, selectedCourseId, input.message),
    db.aIMessage.findMany({ where: { conversationId }, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  await db.aIMessage.create({ data: { conversationId, role: "USER", content: input.message } });

  const historyText = history.reverse().map((item) => `${item.role}: ${item.content}`).join("\n");
  const systemInstruction = `${buildTutorSystemInstruction(input.mode)}${config?.systemInstruction ? `\n\nADDITIONAL APPROVED ACADEMY INSTRUCTIONS:\n${config.systemInstruction}` : ""}`;
  const model = config?.model || process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const usage = await db.aIUsageRecord.create({ data: { userId: input.userId, conversationId, model, status: "PENDING" } });
  return { conversationId, selectedCourseId, context, historyText, systemInstruction, model, config, usage, input };
}

async function saveTutorResult(prepared: Awaited<ReturnType<typeof prepareTutorMessage>>, result: { text: string; model: string; promptTokens: number; outputTokens: number }) {
  const { conversationId, selectedCourseId, usage, input } = prepared;
  await db.$transaction([
    db.aIMessage.create({ data: { conversationId, role: "ASSISTANT", content: result.text, model: result.model, promptTokens: result.promptTokens, outputTokens: result.outputTokens } }),
    db.aIUsageRecord.update({ where: { id: usage.id }, data: { status: "COMPLETED", model: result.model, promptTokens: result.promptTokens, outputTokens: result.outputTokens } }),
    db.studentLearningActivity.create({ data: { userId: input.userId, courseId: selectedCourseId ?? null, type: input.mode === "PRACTICE" ? "PRACTICE_ATTEMPT" : input.mode === "QUIZ" ? "QUIZ_ATTEMPT" : input.mode === "REVISION" ? "REVISION" : "TOPIC_DISCUSSED", topic: input.message.slice(0, 200), metadata: JSON.stringify({ outcome: "interaction recorded; correctness not assessed" }) } }),
    db.aIConversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);
}

async function markTutorFailure(usageId: string) {
  await db.aIUsageRecord.update({ where: { id: usageId }, data: { status: "FAILED" } });
}

export async function sendTutorMessage(input: TutorInput) {
  const prepared = await prepareTutorMessage(input);
  let result;
  try {
    result = await generateTutorResponse(prepared.systemInstruction, `${prepared.context}\n\nRECENT CONVERSATION:\n${prepared.historyText}\nUSER: ${input.message}`, {
      model: prepared.model,
      maxOutputTokens: prepared.config?.maxOutputTokens,
      temperature: prepared.config?.temperature,
    });
  } catch (error) {
    await markTutorFailure(prepared.usage.id);
    throw error;
  }
  await saveTutorResult(prepared, result);
  return { conversationId: prepared.conversationId, text: result.text, promptTokens: result.promptTokens, outputTokens: result.outputTokens };
}

export async function streamTutorMessage(input: TutorInput) {
  const prepared = await prepareTutorMessage(input);
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let text = "";
      let promptTokens = 0;
      let outputTokens = 0;
      try {
        const stream = await generateTutorResponseStream(prepared.systemInstruction, `${prepared.context}\n\nRECENT CONVERSATION:\n${prepared.historyText}\nUSER: ${input.message}`, {
          model: prepared.model,
          maxOutputTokens: prepared.config?.maxOutputTokens,
          temperature: prepared.config?.temperature,
        });
        for await (const chunk of stream) {
          const part = chunk.text ?? "";
          if (part) {
            text += part;
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: part })}\n\n`));
          }
          promptTokens = chunk.usageMetadata?.promptTokenCount ?? promptTokens;
          outputTokens = chunk.usageMetadata?.candidatesTokenCount ?? outputTokens;
        }
        await saveTutorResult(prepared, { text, model: prepared.model, promptTokens, outputTokens });
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, conversationId: prepared.conversationId, promptTokens, outputTokens })}\n\n`));
        controller.close();
      } catch {
        await markTutorFailure(prepared.usage.id);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: "The AI Tutor could not complete this request." })}\n\n`));
        controller.close();
      }
    },
  });
}
