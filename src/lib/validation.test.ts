import { describe, expect, it } from "vitest";
import { loginSchema, preferencesSchema, registrationSchema } from "./validation";

describe("registration validation", () => {
  it("requires matching strong passwords", () => {
    const parsed = registrationSchema.safeParse({ firstName:"Ada", lastName:"Okoro", phone:"08012345678", password:"StrongPass1!", passwordConfirmation:"StrongPass2!" });
    expect(parsed.success).toBe(false);
  });
  it("allows phone-only registration", () => {
    const parsed = registrationSchema.safeParse({ firstName:"Ada", lastName:"Okoro", phone:"08012345678", password:"StrongPass1!", passwordConfirmation:"StrongPass1!", email:"" });
    expect(parsed.success).toBe(true);
  });
});

describe("authentication validation", () => {
  it("accepts a phone or student identifier", () => expect(loginSchema.safeParse({identifier:"TA-2026-123456",password:"secret"}).success).toBe(true));
});

describe("learning preferences", () => {
  it("rejects unknown levels", () => expect(preferencesSchema.safeParse({interests:"Data",preferredLanguage:"English",level:"Expert",preferredFormat:"Self-paced"}).success).toBe(false));
});
