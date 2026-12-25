import { beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ generateContent: vi.fn(), generateContentStream: vi.fn() }));
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent: sdk.generateContent, generateContentStream: sdk.generateContentStream };
  },
}));

import { createGeminiClient, generateTutorResponse, generateTutorResponseStream, getGeminiModel } from "./gemini";

async function* chunks() {
  yield { text: "First part", usageMetadata: { promptTokenCount: 10 } };
  yield { text: " second part", usageMetadata: { candidatesTokenCount: 8 } };
}

describe("Gemini server adapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = "test-key-not-used-for-network";
    delete process.env.GEMINI_MODEL;
  });

  it("fails closed without a server API key", () => {
    delete process.env.GEMINI_API_KEY;
    expect(() => createGeminiClient()).toThrow("GEMINI_API_KEY is not configured.");
  });

  it("uses the configurable default model and records usage", async () => {
    sdk.generateContent.mockResolvedValue({ text: "A guided explanation", usageMetadata: { promptTokenCount: 15, candidatesTokenCount: 25 } });
    const result = await generateTutorResponse("Teach clearly", "Explain fractions", { maxOutputTokens: 400 });
    expect(getGeminiModel()).toBe("gemini-2.5-flash");
    expect(result).toEqual({ text: "A guided explanation", model: "gemini-2.5-flash", promptTokens: 15, outputTokens: 25 });
    expect(sdk.generateContent).toHaveBeenCalledOnce();
  });

  it("propagates provider failures for safe route-level handling", async () => {
    sdk.generateContent.mockRejectedValue(new Error("quota"));
    await expect(generateTutorResponse("System", "Question")).rejects.toThrow("quota");
  });

  it("uses the official streaming API and yields chunks", async () => {
    sdk.generateContentStream.mockResolvedValue(chunks());
    const stream = await generateTutorResponseStream("System", "Question");
    const output: string[] = [];
    for await (const chunk of stream) output.push(chunk.text ?? "");
    expect(output).toEqual(["First part", " second part"]);
    expect(sdk.generateContentStream).toHaveBeenCalledOnce();
  });
});
