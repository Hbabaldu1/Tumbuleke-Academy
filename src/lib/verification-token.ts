import { createHmac, timingSafeEqual } from "node:crypto";

export function verificationTokenHash(userId: string, value: string) {
  const key = process.env.VERIFICATION_SECRET ?? process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("VERIFICATION_SECRET or a strong SESSION_SECRET is required.");
  return createHmac("sha256", key).update(`${userId}:${value}`).digest("hex");
}

export function safeHashEqual(left: string, right: string) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
