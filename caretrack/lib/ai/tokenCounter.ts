// ─── Rough token estimation ────────────────────────────────────────────────────
// Rule of thumb: 1 token ≈ 4 characters (English text)

export function estimateTokenCount(text: string): number {
  if (!text) return 0;
  const charCount = text.length;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.ceil((charCount / 4 + wordCount * 1.3) / 2);
}

// ─── Check if prompt is within safe limits ────────────────────────────────────

export function validatePromptLength(
  systemPrompt: string,
  userPrompt: string,
  maxInputTokens: number = 2000
): { valid: boolean; estimatedTokens: number; message?: string } {
  const combined = systemPrompt + " " + userPrompt;
  const estimated = estimateTokenCount(combined);

  if (estimated > maxInputTokens) {
    return {
      valid: false,
      estimatedTokens: estimated,
      message: `Prompt too long. Estimated ${estimated} tokens (max ${maxInputTokens}).`,
    };
  }

  return { valid: true, estimatedTokens: estimated };
}

// ─── Truncate text to approximate token limit ─────────────────────────────────

export function truncateToTokenLimit(text: string, maxTokens: number): string {
  const estimated = estimateTokenCount(text);
  if (estimated <= maxTokens) return text;
  const charLimit = maxTokens * 4;
  return text.slice(0, charLimit) + "...";
}
