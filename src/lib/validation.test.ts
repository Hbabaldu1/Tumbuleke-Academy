import { describe, expect, it } from "vitest";
import { loginSchema, preferencesSchema, registrationSchema } from "./validation";

describe("registration validation", () => {
  const validRegistration = { firstName: "Ada", lastName: "Okoro", dateOfBirth: "1990-01-01", phone: "08012345678", privacyConsent: "on", password: "StrongPass1!", passwordConfirmation: "StrongPass1!", email: "" };

  it("requires matching strong passwords", () => {
    const parsed = registrationSchema.safeParse({ ...validRegistration, passwordConfirmation: "StrongPass2!" });
    expect(parsed.success).toBe(false);
  });
  it("allows phone-only adult registration with privacy consent", () => {
    const parsed = registrationSchema.safeParse(validRegistration);
    expect(parsed.success).toBe(true);
  });
  it("rejects applicants under 18", () => {
    const parsed = registrationSchema.safeParse({ ...validRegistration, dateOfBirth: new Date().toISOString().slice(0, 10) });
    expect(parsed.success).toBe(false);
  });
  it("requires privacy consent", () => {
    const withoutConsent = { ...validRegistration, privacyConsent: undefined };
    expect(registrationSchema.safeParse(withoutConsent).success).toBe(false);
  });
});

describe("authentication validation", () => {
  it("accepts a phone or student identifier", () => expect(loginSchema.safeParse({identifier:"TA-2026-123456",password:"secret"}).success).toBe(true));
});

describe("learning preferences", () => {
  it("rejects unknown levels", () => expect(preferencesSchema.safeParse({interests:"Data",preferredLanguage:"English",level:"Expert",preferredFormat:"Self-paced"}).success).toBe(false));
});
