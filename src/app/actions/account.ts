"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getSession, hashPassword, normalizePhone, revokeAllSessions } from "@/lib/auth";
import { consumeRateLimits } from "@/lib/rate-limit";
import { deliverPasswordReset, deliverPhoneCode } from "@/lib/delivery";
import { passwordSchema } from "@/lib/validation";
import { safeHashEqual, verificationTokenHash } from "@/lib/verification-token";
import { randomInt } from "node:crypto";

const genericRecoveryMessage = "If an account matches this identifier, recovery instructions will be sent.";

async function requestIp() {
  const requestHeaders = await headers();
  return requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? requestHeaders.get("x-real-ip") ?? "unknown";
}

export async function resendPhoneCodeAction() {
  const user = await getSession();
  if (!user || user.phoneVerified) return { ok: false as const, message: "Verification is unavailable for this account." };
  if (!await consumeRateLimits("verification-resend", user.id, await requestIp(), 3, 60 * 60 * 1000)) {
    return { ok: false as const, message: "Please wait before requesting another code." };
  }
  const previous = await db.accountVerification.findFirst({ where: { userId: user.id, type: "PHONE", usedAt: null }, orderBy: { createdAt: "desc" } });
  if (previous?.lastSentAt && Date.now() - previous.lastSentAt.getTime() < 60_000) {
    return { ok: false as const, message: "Please wait one minute before requesting another code." };
  }
  const code = String(randomInt(100000, 1000000));
  const now = new Date();
  await db.$transaction([
    db.accountVerification.updateMany({ where: { userId: user.id, type: "PHONE", usedAt: null }, data: { usedAt: now } }),
    db.accountVerification.create({ data: { userId: user.id, type: "PHONE", tokenHash: verificationTokenHash(user.id, code), expiresAt: new Date(now.getTime() + 10 * 60 * 1000), lastSentAt: now } }),
  ]);
  await deliverPhoneCode(user.phone, code);
  return { ok: true as const, message: "A new verification code was sent." };
}

export async function verifyPhoneAction(formData: FormData) {
  const user = await getSession();
  if (!user) return { ok: false as const, message: "Sign in to verify your phone number." };
  if (user.phoneVerified) redirect("/onboarding");
  const code = String(formData.get("code") ?? "").trim();
  if (!/^\d{6}$/.test(code)) return { ok: false as const, message: "Enter the six-digit code." };
  if (!await consumeRateLimits("verification-attempt", user.id, await requestIp(), 8, 15 * 60 * 1000)) {
    return { ok: false as const, message: "Too many attempts. Try again later." };
  }
  const now = new Date();
  const record = await db.accountVerification.findFirst({ where: { userId: user.id, type: "PHONE", usedAt: null, expiresAt: { gt: now }, attempts: { lt: 5 } }, orderBy: { createdAt: "desc" } });
  if (!record || !safeHashEqual(record.tokenHash, verificationTokenHash(user.id, code))) {
    if (record) await db.accountVerification.updateMany({ where: { id: record.id, usedAt: null, attempts: { lt: 5 } }, data: { attempts: { increment: 1 } } });
    return { ok: false as const, message: "The code is invalid or expired." };
  }
  const marked = await db.$transaction(async (transaction) => {
    const claimed = await transaction.accountVerification.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: now }, attempts: { lt: 5 } }, data: { usedAt: now } });
    if (claimed.count !== 1) return false;
    await transaction.user.update({ where: { id: user.id }, data: { phoneVerified: true } });
    await transaction.accountVerification.updateMany({ where: { userId: user.id, type: "PHONE", id: { not: record.id }, usedAt: null }, data: { usedAt: now } });
    await transaction.auditLog.create({ data: { actorId: user.id, action: "PHONE_VERIFIED", entityType: "User", entityId: user.id } });
    return true;
  });
  if (!marked) return { ok: false as const, message: "The code is invalid or expired." };
  redirect("/onboarding");
}

export async function forgotPasswordAction(formData: FormData) {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const ip = await requestIp();
  if (identifier.length < 3 || identifier.length > 160 || !await consumeRateLimits("password-recovery", identifier || "unknown", ip, 3, 60 * 60 * 1000)) {
    return { ok: true as const, message: genericRecoveryMessage };
  }
  const isEmail = identifier.includes("@");
  const normalized = isEmail ? identifier.toLowerCase() : normalizePhone(identifier);
  const user = isEmail ? await db.user.findUnique({ where: { email: normalized } }) : await db.user.findUnique({ where: { phone: normalized } });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const now = new Date();
    await db.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: now } });
    const reset = await db.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt: new Date(now.getTime() + 60 * 60 * 1000) } });
    try {
      const base = process.env.APP_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");
      if (!base) throw new Error("APP_URL is required in production.");
      const url = new URL("/reset-password", base);
      url.searchParams.set("token", token);
      await deliverPasswordReset({ email: user.email, phone: user.phone, url: url.toString() });
    } catch (error) {
      await db.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } });
      console.error("Password recovery delivery failed.", error instanceof Error ? error.message : "unknown error");
    }
  }
  return { ok: true as const, message: genericRecoveryMessage };
}

export async function resetPasswordAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("passwordConfirmation") ?? "");
  if (!passwordSchema.safeParse(password).success || password !== confirmation) throw new Error("Use a password of at least 10 characters with uppercase, lowercase, numeric and special characters; both fields must match.");
  if (!/^[a-f0-9]{64}$/i.test(token)) throw new Error("This reset link is invalid or has expired.");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const reset = await db.passwordResetToken.findUnique({ where:{tokenHash} });
  if (!reset || reset.usedAt || reset.expiresAt < new Date()) throw new Error("This reset link is invalid or has expired.");
  await db.$transaction(async (transaction) => {
    const now = new Date();
    const claimed = await transaction.passwordResetToken.updateMany({ where: { id: reset.id, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
    if (claimed.count !== 1) throw new Error("This reset link is invalid or has expired.");
    await transaction.user.update({ where: { id: reset.userId }, data: { passwordHash: await hashPassword(password) } });
    await transaction.session.deleteMany({ where: { userId: reset.userId } });
    await transaction.auditLog.create({ data: { actorId: reset.userId, action: "PASSWORD_RESET", entityType: "User", entityId: reset.userId } });
  });
  redirect("/login");
}
