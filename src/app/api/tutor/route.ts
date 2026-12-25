import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { streamTutorMessage } from "@/lib/ai/tutor-service";
import { assertGeminiConfigured } from "@/lib/ai/gemini";

export const runtime = "nodejs";

const tutorRequestSchema = z.object({
  conversationId: z.string().min(1).max(100).optional(),
  courseId: z.string().min(1).max(100).optional(),
  mode: z.enum(["LEARN", "PRACTICE", "QUIZ", "EXPLAIN", "REVISION", "STUDY_PLAN"]),
  message: z.string().trim().min(1).max(4000),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getSession();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (!user.phoneVerified || !user.roles.some((role) => role.role === "STUDENT")) return NextResponse.json({ error: "Student verification required." }, { status: 403 });
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > 8192) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8192) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 }); }
    const parsed = tutorRequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid tutor request." }, { status: 400 });
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip") ?? "unknown";
    assertGeminiConfigured();
    const stream = await streamTutorMessage({ ...parsed.data, userId: user.id, ip });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tutor request failed.";
    if (message.includes("access denied") || message.includes("not found") || message.includes("cannot be changed")) return NextResponse.json({ error: "The requested conversation or course is unavailable." }, { status: 403 });
    if (message.includes("limit reached") || message.includes("request limit")) return NextResponse.json({ error: message }, { status: 429 });
    if (message.includes("GEMINI_API_KEY") || message.includes("disabled")) return NextResponse.json({ error: "The AI Tutor is unavailable right now." }, { status: 503 });
    const providerStatus = (error as { status?: number } | null)?.status;
    if (providerStatus === 429) return NextResponse.json({ error: "Gemini quota is exhausted. Please try again later." }, { status: 429 });
    return NextResponse.json({ error: "The AI Tutor could not complete this request." }, { status: 502 });
  }
}
