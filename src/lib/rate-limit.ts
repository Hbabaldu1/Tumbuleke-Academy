export interface RateLimiter {
  consume(key: string, limit: number, windowMs: number): boolean;
}

type WindowEntry = {
  count: number;
  resetAt: number;
};

export function createMemoryRateLimiter(
  now: () => number = () => Date.now()
): RateLimiter {
  const entries = new Map<string, WindowEntry>();

  return {
    consume(key: string, limit: number, windowMs: number): boolean {
      const currentTime = now();
      const existing = entries.get(key);

      if (!existing || currentTime >= existing.resetAt) {
        if (limit <= 0) {
          entries.set(key, { count: 0, resetAt: currentTime + windowMs });
          return false;
        }
        entries.set(key, { count: 1, resetAt: currentTime + windowMs });
        return true;
      }

      if (existing.count >= limit) {
        return false;
      }

      existing.count += 1;
      return true;
    },
  };
    }
