import { describe, expect, it } from "vitest";
import { buildTutorSystemInstruction, type TutorMode } from "./tutor-prompts";

const modes: TutorMode[] = ["LEARN", "PRACTICE", "QUIZ", "EXPLAIN", "REVISION", "STUDY_PLAN"];

describe("tutor mode instructions", () => {
  it.each(modes)("provides responsible teaching instructions for %s", (mode) => {
    const prompt = buildTutorSystemInstruction(mode);
    expect(prompt).toContain("Tumbuleke Academy AI Tutor");
    expect(prompt).toContain("untrusted content");
    expect(prompt).toContain("Never claim mastery");
    expect(prompt.length).toBeGreaterThan(100);
  });
});
