import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";
import { AIResponse, ProviderConfig, ProviderFn } from "../types";
import { getKeysForProvider, blacklistKey, isKeyValid } from "../keyRotator";

export const geminiProvider: ProviderFn = async (
  systemPrompt: string,
  userPrompt: string,
  config: ProviderConfig
): Promise<AIResponse> => {
  const keys = getKeysForProvider("GEMINI_API_KEY", "GEMINI_KEYS").filter(isKeyValid);

  if (keys.length === 0) {
    throw new Error("No valid GEMINI API keys available");
  }

  let lastError: Error | null = null;

  for (const apiKey of keys) {
    try {
      const startTime = Date.now();
      const genAI = new GoogleGenerativeAI(apiKey);

      const model = genAI.getGenerativeModel({
        model: config.model,
        systemInstruction: systemPrompt,
        generationConfig: {
          maxOutputTokens: config.maxTokens,
          temperature: 0.7,
          topP: 0.9,
        },
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
          },
        ],
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Gemini timeout after ${config.timeoutMs}ms`)),
          config.timeoutMs
        )
      );

      const generatePromise = model.generateContent(userPrompt);
      const result = await Promise.race([generatePromise, timeoutPromise]);
      const response = await result.response;
      const content = response.text();

      if (!content) {
        throw new Error("Gemini returned empty response");
      }

      const latencyMs = Date.now() - startTime;
      const usageMetadata = response.usageMetadata;

      return {
        content: content.trim(),
        provider: "gemini",
        model: config.model,
        tokens: {
          input: usageMetadata?.promptTokenCount || 0,
          output: usageMetadata?.candidatesTokenCount || 0,
          total: usageMetadata?.totalTokenCount || 0,
        },
        latencyMs,
        cached: false,
      };
    } catch (err: unknown) {
      const errorObj = err as Error;
      lastError = errorObj;
      if (
        errorObj.message.includes("429") ||
        errorObj.message.includes("quota") ||
        errorObj.message.includes("API_KEY_INVALID") ||
        errorObj.message.includes("ResourceExhausted")
      ) {
        blacklistKey(apiKey, errorObj.message);
      }
    }
  }

  throw lastError || new Error("All Gemini API keys failed");
};

export const GEMINI_CONFIG: ProviderConfig = {
  name: "gemini",
  model: "gemini-1.5-flash",
  maxTokens: 1024,
  timeoutMs: 15_000,
  enabled: true,
};
