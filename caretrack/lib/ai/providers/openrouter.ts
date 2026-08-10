import { AIResponse, ProviderConfig, ProviderFn } from "../types";
import { getKeysForProvider, blacklistKey, isKeyValid } from "../keyRotator";

export const openrouterProvider: ProviderFn = async (
  systemPrompt: string,
  userPrompt: string,
  config: ProviderConfig
): Promise<AIResponse> => {
  const keys = getKeysForProvider("OPENROUTER_API_KEY", "OPENROUTER_KEYS").filter(isKeyValid);

  if (keys.length === 0) {
    throw new Error("No valid OPENROUTER API keys available");
  }

  let lastError: Error | null = null;

  for (const apiKey of keys) {
    const startTime = Date.now();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || "https://caretrack.vercel.app";

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      config.timeoutMs
    );

    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": appUrl,
            "X-Title": "CareTrack",
          },
          body: JSON.stringify({
            model: config.model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            max_tokens: config.maxTokens,
            temperature: 0.7,
            top_p: 0.9,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error");
        if (response.status === 429 || response.status === 401 || response.status === 402) {
          blacklistKey(apiKey, `HTTP ${response.status}: ${errorText}`);
        }
        throw new Error(`OpenRouter error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error("OpenRouter returned empty response");
      }

      const latencyMs = Date.now() - startTime;
      const usage = data.usage;

      return {
        content: content.trim(),
        provider: "openrouter",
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
      const err = error as Error;
      lastError = err;
    }
  }

  throw lastError || new Error("All OpenRouter API keys failed");
};

export const OPENROUTER_CONFIG: ProviderConfig = {
  name: "openrouter",
  model: "anthropic/claude-3-haiku",
  maxTokens: 1024,
  timeoutMs: 20_000,
  enabled: true,
};
