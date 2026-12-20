import { describe, expect, it } from "vitest";
import { passwordSchema } from "./validation";

describe("password policy", () => {
  it("accepts a strong password", () => {
    expect(passwordSchema.safeParse("SecurePass1!").success).toBe(true);
  });

  it("rejects weak passwords", () => {
    expect(passwordSchema.safeParse("password").success).toBe(false);
    expect(passwordSchema.safeParse("PASSWORD1!").success).toBe(false);
  });
});
