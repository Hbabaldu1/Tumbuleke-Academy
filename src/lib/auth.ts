import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { createSessionToken, hashSessionToken, resolveSessionToken } from "./session-token";

const SESSION_COOKIE = "tumbuleke_session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.session.create({ data: { userId, tokenHash: hashSessionToken(token), expiresAt } });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", expires: expiresAt, path: "/" });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function revokeAllSessions(userId: string) {
  await db.session.deleteMany({ where: { userId } });
}

export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const session = await resolveSessionToken(token, (tokenHash) => db.session.findUnique({
      where: { tokenHash },
      include: { user: { include: { roles: true, profile: true, onboarding: true } } },
    }));
    if (!session) return null;
    const user = session.user;
    if (!user || user.status === "SUSPENDED") return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (!user.phoneVerified && user.roles.some((role) => role.role === "STUDENT")) redirect("/verify-phone");
  return user;
}

export async function requireRole(roles: ("SUPER_ADMIN" | "ACADEMY_ADMIN" | "INSTRUCTOR" | "STUDENT")[]) {
  const user = await requireUser();
  const userRoles = user.roles.map((role) => role.role);
  if (!roles.some((role) => userRoles.includes(role))) redirect("/dashboard");
  return user;
}

export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+234${digits.slice(1)}`;
  return `+${digits}`;
}
