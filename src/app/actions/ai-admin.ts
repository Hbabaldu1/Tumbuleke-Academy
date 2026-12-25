"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function saveAiConfigurationAction(formData: FormData) {
  const admin = await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const model = String(formData.get("model") ?? "").trim();
  const dailyLimit = Number(formData.get("dailyLimit"));
  const monthlyLimit = Number(formData.get("monthlyLimit"));
  const requestsPerMinute = Number(formData.get("requestsPerMinute"));
  const maxOutputTokens = Number(formData.get("maxOutputTokens"));
  const temperature = Number(formData.get("temperature"));
  const systemInstruction = String(formData.get("systemInstruction") ?? "").trim();
  if (!/^[a-zA-Z0-9._-]{3,80}$/.test(model) || !Number.isInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 5000 || !Number.isInteger(monthlyLimit) || monthlyLimit < dailyLimit || monthlyLimit > 100000 || !Number.isInteger(requestsPerMinute) || requestsPerMinute < 1 || requestsPerMinute > 120 || !Number.isInteger(maxOutputTokens) || maxOutputTokens < 128 || maxOutputTokens > 8192 || !Number.isFinite(temperature) || temperature < 0 || temperature > 2 || systemInstruction.length > 3000) {
    throw new Error("AI Tutor settings are invalid.");
  }
  const enabled = formData.get("enabled") === "on";
  await db.aIConfiguration.upsert({
    where: { key: "default" },
    update: { enabled, model, dailyLimit, monthlyLimit, requestsPerMinute, maxOutputTokens, temperature, systemInstruction: systemInstruction || null },
    create: { key: "default", enabled, model, dailyLimit, monthlyLimit, requestsPerMinute, maxOutputTokens, temperature, systemInstruction: systemInstruction || null },
  });
  await db.auditLog.create({ data: { actorId: admin.id, action: "AI_CONFIGURATION_UPDATED", entityType: "AIConfiguration", entityId: "default", metadata: JSON.stringify({ enabled, model, dailyLimit, monthlyLimit, requestsPerMinute, maxOutputTokens, temperature }) } });
  revalidatePath("/admin/ai");
}
