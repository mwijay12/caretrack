import { AIResponse, ProviderConfig, ProviderFn } from "../types";
import { getKeysForProvider, blacklistKey, isKeyValid } from "../keyRotator";

export const cerebrasProvider: ProviderFn = async (
  systemPrompt: string,
  userPrompt: string,
  config: ProviderConfig
): Promise<AIResponse> => {
  const keys = getKeysForProvider("CEREBRAS_API_KEY", "CEREBRAS_KEYS").filter(isKeyValid);

  if (keys.length === 0) {
    throw new Error("No valid CEREBRAS API keys available");
  }

  let lastError: Error | null = null;

  for (const apiKey of keys) {
    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs);

    try {
      const response = await fetch("https://api.cerebras.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          max_tokens: config.maxTokens,
          temperature: 0.7,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error");
        if (response.status === 429 || response.status === 401) {
          blacklistKey(apiKey, `HTTP ${response.status}: ${errorText}`);
        }
        throw new Error(`Cerebras error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error("Cerebras returned empty response");
      }

      const latencyMs = Date.now() - startTime;
      const usage = data.usage;

      return {
        content: content.trim(),
        provider: "cerebras",
        model: config.model,
        tokens: {
          input: usage?.prompt_tokens || 0,
          output: usage?.completion_tokens || 0,
          total: usage?.total_tokens || 0,
        },
        latencyMs,
        cached: false,
      };
    } catch (error: unknown) {
      clearTimeout(timeoutId);
      lastError = error as Error;
    }
  }

  throw lastError || new Error("All Cerebras API keys failed");
};

export const CEREBRAS_CONFIG: ProviderConfig = {
  name: "cerebras",
  model: "llama3.1-8b",
  maxTokens: 1024,
  timeoutMs: 10_000,
  enabled: true,
};
