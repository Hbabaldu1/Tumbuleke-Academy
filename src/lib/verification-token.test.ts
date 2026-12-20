import { describe, expect, it } from "vitest";
import { safeHashEqual, verificationTokenHash } from "./verification-token";

describe("phone OTP storage", () => {
  it("stores a HMAC-derived hash instead of a plaintext code", () => {
    process.env.VERIFICATION_SECRET = "test-verification-secret-with-at-least-32-characters";
    const hash = verificationTokenHash("user-1", "123456");
    expect(hash).not.toBe("123456");
    expect(hash).toHaveLength(64);
    expect(safeHashEqual(hash, verificationTokenHash("user-1", "123456"))).toBe(true);
  });

  it("does not accept a code from another user", () => {
    process.env.VERIFICATION_SECRET = "test-verification-secret-with-at-least-32-characters";
    expect(safeHashEqual(verificationTokenHash("user-1", "123456"), verificationTokenHash("user-2", "123456"))).toBe(false);
  });
});
