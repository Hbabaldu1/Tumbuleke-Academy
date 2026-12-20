import { describe, expect, it } from "vitest";
import { canUseOnboardingAction, nextOnboardingStep } from "./onboarding-state";

describe("onboarding state machine", () => {
  it("supports forward, back and optional skips", () => {
    expect(nextOnboardingStep(1, "continue")).toBe(2);
    expect(nextOnboardingStep(3, "back")).toBe(2);
    expect(nextOnboardingStep(4, "skip")).toBe(5);
  });

  it("cannot advance beyond completion or back from step one", () => {
    expect(canUseOnboardingAction(1, false, "back")).toBe(false);
    expect(canUseOnboardingAction(7, false, "continue")).toBe(false);
  });

  it("only allows optional profile, preference and objective skips", () => {
    expect(canUseOnboardingAction(2, false, "skip")).toBe(true);
    expect(canUseOnboardingAction(5, false, "skip")).toBe(false);
  });
});
