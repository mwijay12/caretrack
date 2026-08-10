// ─── AI Request types ─────────────────────────────────────────────────────────

export type AIRequestType =
  | "progress_narrative"
  | "general";

export interface AIRequest {
  prompt: string;
  type: AIRequestType;
  context?: Record<string, unknown>;
  maxTokens?: number;
  temperature?: number;
}

// ─── AI Response types ────────────────────────────────────────────────────────

export interface AITokenUsage {
  input: number;
  output: number;
  total: number;
}

export interface AIResponse {
  content: string;
  provider: string;
  model: string;
  tokens: AITokenUsage;
  latencyMs: number;
  cached: boolean;
}

// ─── Provider types ───────────────────────────────────────────────────────────

export type ProviderName = "gemini" | "groq" | "cerebras" | "openrouter";

export interface ProviderConfig {
  name: ProviderName;
  model: string;
  maxTokens: number;
  timeoutMs: number;
  enabled: boolean;
}

export interface ProviderHealth {
  name: ProviderName;
  consecutiveFailures: number;
  isDegraded: boolean;
  degradedAt: number | null;
  lastError: string | null;
}

// ─── Provider function signature ──────────────────────────────────────────────

export type ProviderFn = (
  systemPrompt: string,
  userPrompt: string,
  config: ProviderConfig
) => Promise<AIResponse>;

// ─── AI Log entry (stored in Firestore) ──────────────────────────────────────

export interface AILogEntry {
  userId: string;
  userRole: string;
  type: AIRequestType;
  provider: string;
  model: string;
  tokens: AITokenUsage;
  latencyMs: number;
  success: boolean;
  errorCode?: string;
  timestamp: string;
}

// ─── API error codes ──────────────────────────────────────────────────────────

export const AI_ERROR_CODES = {
  RATE_LIMITED: "RATE_LIMITED",
  ALL_PROVIDERS_FAILED: "ALL_PROVIDERS_FAILED",
  INVALID_REQUEST: "INVALID_REQUEST",
  PROMPT_TOO_LONG: "PROMPT_TOO_LONG",
  UNAUTHORIZED: "UNAUTHORIZED",
  PROVIDER_ERROR: "PROVIDER_ERROR",
  TIMEOUT: "TIMEOUT",
} as const;
