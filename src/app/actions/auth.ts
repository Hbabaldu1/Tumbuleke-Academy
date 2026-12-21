"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, normalizePhone, verifyPassword } from "@/lib/auth";
import { loginSchema, registrationSchema } from "@/lib/validation";
import { consumeRateLimits } from "@/lib/rate-limit";
import { deliverPhoneCode } from "@/lib/delivery";
import { verificationTokenHash } from "@/lib/verification-token";
import type { RegistrationActionState } from "@/app/actions/auth-state";

const PRIVACY_NOTICE_VERSION = "2026-01";

async function requestIp() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? requestHeaders.get("x-real-ip") ?? "unknown";
}

function generateStudentId() {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `TA-${year}-${random}`;
}

export async function registerAction(
  _previousState: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = registrationSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", message: "Please correct the highlighted information.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;
  const phone = normalizePhone(data.phone);
  const email = data.email?.trim().toLowerCase() || null;
  if (phone.length < 10) return { status: "error", message: "Enter a valid phone number." };
  const existing = await db.user.findFirst({ where: { OR: [{ phone }, ...(email ? [{ email }] : [])] } });
  if (existing) return { status: "error", message: "An account already exists for this email or phone number." };

  let studentId = generateStudentId();
  while (await db.user.findUnique({ where: { studentId } })) studentId = generateStudentId();

  const user = await db.user.create({
    data: {
      studentId,
      email,
      phone,
      whatsapp: data.whatsapp ? normalizePhone(data.whatsapp) : null,
      passwordHash: await hashPassword(data.password),
      status: "PENDING",
      roles: { create: { role: "STUDENT" } },
      profile: { create: {
        firstName: data.firstName,
        middleName: data.middleName || null,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth || null,
        gender: data.gender || null,
        state: data.state || null,
        localGovernmentArea: data.localGovernmentArea || null,
        residentialAddress: data.residentialAddress || null,
        educationalQualification: data.educationalQualification || null,
        currentEducationalStatus: data.currentEducationalStatus || null,
        digitalLiteracyLevel: data.digitalLiteracyLevel || null,
      } },
      onboarding: { create: { currentStep: 1 } },
      privacyConsents: { create: { noticeVersion: PRIVACY_NOTICE_VERSION } },
    }
  });
  const code = String(randomInt(100000, 1000000));
  await db.accountVerification.create({ data: { userId: user.id, type: "PHONE", tokenHash: verificationTokenHash(user.id, code), expiresAt: new Date(Date.now() + 10 * 60 * 1000), lastSentAt: new Date() } });
  await db.auditLog.create({ data: { actorId: user.id, action: "STUDENT_REGISTERED", entityType: "User", entityId: user.id } });
  await deliverPhoneCode(phone, code);
  await createSession(user.id);
  redirect("/verify-phone");
}

export async function loginAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const rateKey = String(raw.identifier ?? "unknown").toLowerCase();
  if (!await consumeRateLimits("login", rateKey, await requestIp(), 8, 15 * 60 * 1000)) return { ok: false as const, message: "Too many attempts. Try again after 15 minutes." };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, message: "Enter your student ID, email or phone number and password." };
  const identifier = parsed.data.identifier;
  const phoneCandidate = identifier.includes("@") || identifier.startsWith("TA-") ? null : normalizePhone(identifier);
  const emailCandidate = identifier.includes("@") ? identifier.toLowerCase() : identifier;
  const user = await db.user.findFirst({ where: { OR: [{ studentId: identifier }, { email: emailCandidate }, ...(phoneCandidate ? [{ phone: phoneCandidate }] : [])] } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return { ok: false as const, message: "Invalid login details." };
  if (user.status === "SUSPENDED") return { ok: false as const, message: "This account is suspended. Contact an academy administrator." };
  await createSession(user.id);
  if (!user.phoneVerified) redirect("/verify-phone");
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
