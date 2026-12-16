import { createHash, randomBytes } from "node:crypto";

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function resolveSessionToken<T extends { expiresAt: Date }>(
  token: string,
  findByHash: (tokenHash: string) => Promise<T | null>,
  now = new Date(),
) {
  const session = await findByHash(hashSessionToken(token));
  return session && session.expiresAt.getTime() > now.getTime() ? session : null;
}
