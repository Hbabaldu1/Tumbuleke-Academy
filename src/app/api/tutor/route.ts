import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { sendTutorMessage } from "@/lib/ai/tutor-service";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    if (!body || typeof body.message !== "string") return NextResponse.json({ error: "A message is required." }, { status: 400 });
    const allowedModes = ["LEARN", "PRACTICE", "QUIZ", "EXPLAIN", "REVISION", "STUDY_PLAN"] as const;
    if (!allowedModes.includes(body.mode)) return NextResponse.json({ error: "Invalid tutor mode." }, { status: 400 });
    const result = await sendTutorMessage({ userId: user.id, conversationId: typeof body.conversationId === "string" ? body.conversationId : undefined, courseId: typeof body.courseId === "string" ? body.courseId : undefined, mode: body.mode, message: body.message });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tutor request failed.";
    if (message.includes("access denied") || message.includes("not found") || message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthorized tutor request." }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
