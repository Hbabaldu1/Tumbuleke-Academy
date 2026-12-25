import "server-only";
import { GoogleGenAI } from "@google/genai";

export type TutorGeneration = {
  text: string;
  model: string;
  promptTokens: number;
  outputTokens: number;
};

export function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

export function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");
  return new GoogleGenAI({ apiKey, httpOptions: { timeout: 45_000 } });
}

export function assertGeminiConfigured() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not configured.");
}

export function geminiGenerationConfig() {
  const maxOutputTokens = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS ?? "800");
  const temperature = Number(process.env.GEMINI_TEMPERATURE ?? "0.5");
  return {
    maxOutputTokens: Number.isFinite(maxOutputTokens) && maxOutputTokens > 0 ? maxOutputTokens : 800,
    temperature: Number.isFinite(temperature) && temperature >= 0 && temperature <= 2 ? temperature : 0.5,
  };
}

export async function generateTutorResponse(
  systemInstruction: string,
  contents: string,
  options: { model?: string; maxOutputTokens?: number; temperature?: number } = {},
) {
  const ai = createGeminiClient();
  const defaults = geminiGenerationConfig();
  const model = options.model?.trim() || getGeminiModel();
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      maxOutputTokens: options.maxOutputTokens ?? defaults.maxOutputTokens,
      temperature: options.temperature ?? defaults.temperature,
    },
  });
  const usage = response.usageMetadata;
  return {
    text: response.text ?? "",
    model,
    promptTokens: usage?.promptTokenCount ?? 0,
    outputTokens: usage?.candidatesTokenCount ?? 0,
  } satisfies TutorGeneration;
}

export async function generateTutorResponseStream(
  systemInstruction: string,
  contents: string,
  options: { model?: string; maxOutputTokens?: number; temperature?: number } = {},
) {
  const ai = createGeminiClient();
  const defaults = geminiGenerationConfig();
  return ai.models.generateContentStream({
    model: options.model?.trim() || getGeminiModel(),
    contents,
    config: {
      systemInstruction,
      maxOutputTokens: options.maxOutputTokens ?? defaults.maxOutputTokens,
      temperature: options.temperature ?? defaults.temperature,
    },
  });
}
