import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (!user.phoneVerified || !user.roles.some((role) => role.role === "STUDENT")) return NextResponse.json({ error: "Student verification required." }, { status: 403 });
    const conversations = await db.aIConversation.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, take: 50, include: { messages: { orderBy: { createdAt: "asc" }, take: 50, select: { id: true, role: true, content: true, createdAt: true } } } });
    return NextResponse.json({ conversations });
  } catch {
    return NextResponse.json({ error: "Conversation service unavailable." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (!user.phoneVerified || !user.roles.some((role) => role.role === "STUDENT")) return NextResponse.json({ error: "Student verification required." }, { status: 403 });
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > 1024) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1024) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
    if (!body || typeof body !== "object" || !("conversationId" in body) || typeof body.conversationId !== "string" || !body.conversationId) return NextResponse.json({ error: "Conversation ID is required." }, { status: 400 });
    const deleted = await db.aIConversation.deleteMany({ where: { id: body.conversationId, userId: user.id } });
    if (deleted.count !== 1) return NextResponse.json({ error: "Conversation not found or access denied." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Conversation service unavailable." }, { status: 500 });
  }
}
