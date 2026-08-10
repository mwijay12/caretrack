import {
  AIResponse,
  ProviderHealth,
  ProviderName,
  ProviderFn,
  ProviderConfig,
} from "./types";
import { geminiProvider, GEMINI_CONFIG } from "./providers/gemini";
import { groqProvider, GROQ_CONFIG } from "./providers/groq";
import { cerebrasProvider, CEREBRAS_CONFIG } from "./providers/cerebras";
import { openrouterProvider, OPENROUTER_CONFIG } from "./providers/openrouter";
import { getKeysForProvider } from "./keyRotator";

const PROVIDER_DEGRADED_THRESHOLD = 3;
const PROVIDER_RECOVERY_MS = 5 * 60_000;

const PROVIDERS: Array<{
  fn: ProviderFn;
  config: ProviderConfig;
  keysCheck: () => boolean;
}> = [
  {
    fn: geminiProvider,
    config: GEMINI_CONFIG,
    keysCheck: () => getKeysForProvider("GEMINI_API_KEY", "GEMINI_KEYS").length > 0,
  },
  {
    fn: groqProvider,
    config: GROQ_CONFIG,
    keysCheck: () => getKeysForProvider("GROQ_API_KEY", "GROQ_KEYS").length > 0,
  },
  {
    fn: cerebrasProvider,
    config: CEREBRAS_CONFIG,
    keysCheck: () => getKeysForProvider("CEREBRAS_API_KEY", "CEREBRAS_KEYS").length > 0,
  },
  {
    fn: openrouterProvider,
    config: OPENROUTER_CONFIG,
    keysCheck: () => getKeysForProvider("OPENROUTER_API_KEY", "OPENROUTER_KEYS").length > 0,
  },
];

const providerHealth = new Map<ProviderName, ProviderHealth>([
  [
    "gemini",
    {
      name: "gemini",
      consecutiveFailures: 0,
      isDegraded: false,
      degradedAt: null,
      lastError: null,
    },
  ],
  [
    "groq",
    {
      name: "groq",
      consecutiveFailures: 0,
      isDegraded: false,
      degradedAt: null,
      lastError: null,
    },
  ],
  [
    "cerebras",
    {
      name: "cerebras",
      consecutiveFailures: 0,
      isDegraded: false,
      degradedAt: null,
      lastError: null,
    },
  ],
  [
    "openrouter",
    {
      name: "openrouter",
      consecutiveFailures: 0,
      isDegraded: false,
      degradedAt: null,
      lastError: null,
    },
  ],
]);

function isProviderAvailable(name: ProviderName): boolean {
  const health = providerHealth.get(name);
  if (!health) return false;
  if (!health.isDegraded) return true;

  if (
    health.degradedAt &&
    Date.now() - health.degradedAt > PROVIDER_RECOVERY_MS
  ) {
    health.isDegraded = false;
    health.consecutiveFailures = 0;
    health.degradedAt = null;
    health.lastError = null;
    providerHealth.set(name, health);
    console.log(`[AI Router] Provider ${name} recovered from degraded state`);
    return true;
  }

  return false;
}

function recordSuccess(name: ProviderName): void {
  const health = providerHealth.get(name);
  if (!health) return;
  health.consecutiveFailures = 0;
  health.isDegraded = false;
  health.degradedAt = null;
  health.lastError = null;
  providerHealth.set(name, health);
}

function recordFailure(name: ProviderName, error: string): void {
  const health = providerHealth.get(name);
  if (!health) return;

  health.consecutiveFailures++;
  health.lastError = error;

  if (health.consecutiveFailures >= PROVIDER_DEGRADED_THRESHOLD) {
    health.isDegraded = true;
    health.degradedAt = Date.now();
    console.warn(
      `[AI Router] Provider ${name} marked as degraded after ${health.consecutiveFailures} failures`
    );
  }

  providerHealth.set(name, health);
}

export function getProviderHealthStatus(): Record<ProviderName, ProviderHealth> {
  return Object.fromEntries(providerHealth) as Record<
    ProviderName,
    ProviderHealth
  >;
}

export async function routeAIRequest(
  systemPrompt: string,
  userPrompt: string
): Promise<AIResponse> {
  const errors: Array<{ provider: string; error: string }> = [];

  for (const { fn, config, keysCheck } of PROVIDERS) {
    const isEnabled = keysCheck();

    if (!isEnabled) {
      console.log(`[AI Router] Skipping ${config.name} — no keys available`);
      continue;
    }

    if (!isProviderAvailable(config.name)) {
      console.log(`[AI Router] Skipping ${config.name} — currently degraded`);
      continue;
    }

    try {
      console.log(`[AI Router] Trying ${config.name}...`);
      const response = await fn(systemPrompt, userPrompt, config);
      recordSuccess(config.name);
      console.log(
        `[AI Router] ${config.name} succeeded in ${response.latencyMs}ms`
      );
      return response;
    } catch (err: unknown) {
      const errorObj = err as Error;
      const errorMsg = errorObj.message || "Unknown error";
      console.error(`[AI Router] ${config.name} failed:`, errorMsg);
      recordFailure(config.name, errorMsg);
      errors.push({ provider: config.name, error: errorMsg });
    }
  }

  const errorSummary = errors.length > 0
    ? errors.map((e) => `${e.provider}: ${e.error}`).join(" | ")
    : "No AI providers are configured with valid API keys.";

  throw new Error(`All AI providers failed. Errors: ${errorSummary}`);
}
