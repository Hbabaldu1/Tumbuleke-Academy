import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireUser();
    const conversations = await db.aIConversation.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, take: 50, include: { messages: { orderBy: { createdAt: "asc" }, take: 50 } } });
    return NextResponse.json({ conversations });
  } catch {
    return NextResponse.json({ error: "Unauthorized tutor request." }, { status: 401 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    if (!body?.conversationId || typeof body.conversationId !== "string") return NextResponse.json({ error: "Conversation ID is required." }, { status: 400 });
    const deleted = await db.aIConversation.deleteMany({ where: { id: body.conversationId, userId: user.id } });
    if (deleted.count !== 1) return NextResponse.json({ error: "Conversation not found or access denied." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized tutor request." }, { status: 401 });
  }
}
