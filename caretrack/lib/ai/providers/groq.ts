import Groq from "groq-sdk";
import { AIResponse, ProviderConfig, ProviderFn } from "../types";
import { getKeysForProvider, blacklistKey, isKeyValid } from "../keyRotator";

export const groqProvider: ProviderFn = async (
  systemPrompt: string,
  userPrompt: string,
  config: ProviderConfig
): Promise<AIResponse> => {
  const keys = getKeysForProvider("GROQ_API_KEY", "GROQ_KEYS").filter(isKeyValid);

  if (keys.length === 0) {
    throw new Error("No valid GROQ API keys available");
  }

  let lastError: Error | null = null;

  for (const apiKey of keys) {
    try {
      const startTime = Date.now();
      const client = new Groq({ apiKey });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Groq timeout after ${config.timeoutMs}ms`)),
          config.timeoutMs
        )
      );

      const generatePromise = client.chat.completions.create({
        model: config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: config.maxTokens,
        temperature: 0.7,
        top_p: 0.9,
      });

      const completion = await Promise.race([generatePromise, timeoutPromise]);
      const content = completion.choices[0]?.message?.content;

      if (!content) {
        throw new Error("Groq returned empty response");
      }

      const latencyMs = Date.now() - startTime;
      const usage = completion.usage;

      return {
        content: content.trim(),
        provider: "groq",
        model: config.model,
        tokens: {
          input: usage?.prompt_tokens || 0,
          output: usage?.completion_tokens || 0,
          total: usage?.total_tokens || 0,
        },
        latencyMs,
        cached: false,
      };
    } catch (err: unknown) {
      const errorObj = err as Error;
      lastError = errorObj;
      if (
        errorObj.message.includes("429") ||
        errorObj.message.includes("rate_limit") ||
        errorObj.message.includes("invalid_api_key")
      ) {
        blacklistKey(apiKey, errorObj.message);
      }
    }
  }

  throw lastError || new Error("All Groq API keys failed");
};

export const GROQ_CONFIG: ProviderConfig = {
  name: "groq",
  model: "llama-3.1-8b-instant",
  maxTokens: 1024,
  timeoutMs: 10_000,
  enabled: true,
};
