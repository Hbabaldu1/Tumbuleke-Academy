import { describe, expect, it } from "vitest";
import { createMemoryRateLimiter } from "./rate-limit";

describe("memory rate-limit adapter", () => {
  it("limits each key independently and resets after the window", () => {
    let now = 1000;
    const limiter = createMemoryRateLimiter(() => now);
    expect(limiter.consume("login:id", 2, 100)).toBe(true);
    expect(limiter.consume("login:id", 2, 100)).toBe(true);
    expect(limiter.consume("login:id", 2, 100)).toBe(false);
    expect(limiter.consume("login:ip", 2, 100)).toBe(true);
    now = 1101;
    expect(limiter.consume("login:id", 2, 100)).toBe(true);
  });
});
