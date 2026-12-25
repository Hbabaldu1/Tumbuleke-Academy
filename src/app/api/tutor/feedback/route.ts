import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const feedbackSchema = z.object({ conversationId: z.string().min(1).max(100), helpful: z.boolean(), comment: z.string().trim().max(500).optional() });

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!user.phoneVerified || !user.roles.some((role) => role.role === "STUDENT")) return NextResponse.json({ error: "Student verification required." }, { status: 403 });
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 2048) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 2048) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid feedback." }, { status: 400 });
  const owned = await db.aIConversation.findFirst({ where: { id: parsed.data.conversationId, userId: user.id }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  await db.aIInteractionFeedback.create({ data: { conversationId: owned.id, userId: user.id, helpful: parsed.data.helpful, comment: parsed.data.comment || null } });
  return NextResponse.json({ ok: true });
}
