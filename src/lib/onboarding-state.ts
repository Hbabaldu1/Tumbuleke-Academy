export type OnboardingAction = "continue" | "back" | "skip";

export function canUseOnboardingAction(step: number, completed: boolean, action: OnboardingAction) {
  if (completed) return action === "back";
  if (!Number.isInteger(step) || step < 1 || step > 7) return false;
  if (action === "back") return step > 1;
  if (action === "skip") return [2, 3, 4].includes(step);
  return step >= 1 && step < 7;
}

export function nextOnboardingStep(step: number, action: OnboardingAction) {
  if (!canUseOnboardingAction(step, false, action)) return step;
  if (action === "back") return step - 1;
  return step + 1;
}
