import { createHash } from "node:crypto";

export function createMemoryRateLimiter(now: () => number = Date.now) {
  const attempts = new Map<string, { count: number; resetAt: number }>();
  return {
    consume(key: string, limit: number, windowMs: number) {
      const currentTime = now();
      const current = attempts.get(key);
      if (!current || current.resetAt <= currentTime) {
        attempts.set(key, { count: 1, resetAt: currentTime + windowMs });
        return true;
      }
      if (current.count >= limit) return false;
      current.count += 1;
      return true;
    },
  };
}

const developmentLimiter = createMemoryRateLimiter();
const sha = (value: string) => createHash("sha256").update(value).digest("hex");

async function consumeSharedLimit(key: string, limit: number, windowMs: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Shared rate limiting is not configured.");
  const script = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('PEXPIRE',KEYS[1],ARGV[1]) end; return n";
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", script, "1", `ta:limit:${key}`, String(windowMs)]),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Shared rate-limit service failed.");
  const result = await response.json() as { result?: unknown; error?: string };
  if (result.error || typeof result.result !== "number") throw new Error("Shared rate-limit service returned an invalid response.");
  return result.result <= limit;
}

export async function consumeRateLimits(bucket: string, identifier: string, ip: string, limit: number, windowMs: number) {
  const keys = [`${bucket}:id:${sha(identifier.toLowerCase())}`, `${bucket}:ip:${sha(ip || "unknown")}`];
  if (process.env.NODE_ENV === "production") {
    const results = await Promise.all(keys.map((key) => consumeSharedLimit(key, limit, windowMs)));
    return results.every(Boolean);
  }
  return keys.map((key) => developmentLimiter.consume(key, limit, windowMs)).every(Boolean);
}

export async function consumeIdentifierRateLimit(bucket: string, identifier: string, limit: number, windowMs: number) {
  const key = `${bucket}:id:${sha(identifier.toLowerCase())}`;
  if (process.env.NODE_ENV === "production") return consumeSharedLimit(key, limit, windowMs);
  return developmentLimiter.consume(key, limit, windowMs);
}
