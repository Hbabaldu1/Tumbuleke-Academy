"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashPassword, normalizePhone } from "@/lib/auth";

export async function forgotPasswordAction(formData: FormData) {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const where = identifier.includes("@") ? { email: identifier } : { phone: normalizePhone(identifier) };
  const user = await db.user.findUnique({ where } as never);
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    await db.passwordResetToken.create({ data:{ userId:user.id, tokenHash, expiresAt:new Date(Date.now()+60*60*1000) } });
    if (process.env.PASSWORD_RESET_DEBUG === "true") console.log(`Password reset token for ${identifier}: ${token}`);
  }
  return { ok:true as const, message:"If an account matches this identifier, reset instructions will be delivered through the configured channel." };
}

export async function resetPasswordAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("passwordConfirmation") ?? "");
  if (password.length < 10 || password !== confirmation) throw new Error("Password must be at least 10 characters and both fields must match.");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const reset = await db.passwordResetToken.findUnique({ where:{tokenHash} });
  if (!reset || reset.usedAt || reset.expiresAt < new Date()) throw new Error("This reset link is invalid or has expired.");
  await db.$transaction([
    db.user.update({where:{id:reset.userId}, data:{passwordHash:await hashPassword(password)}}),
    db.passwordResetToken.update({where:{id:reset.id}, data:{usedAt:new Date()}}),
  ]);
  redirect("/login");
}
