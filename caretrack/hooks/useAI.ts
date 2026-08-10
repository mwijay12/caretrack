"use client";

import { useState, useCallback } from "react";
import { auth } from "@/lib/firebase/config";
import { AIRequestType, AIResponse } from "@/lib/ai/types";

export interface UseAIReturn {
  generate: (
    type: AIRequestType,
    context: Record<string, unknown>
  ) => Promise<AIResponse | null>;
  loading: boolean;
  error: string | null;
  result: AIResponse | null;
  reset: () => void;
}

export function useAI(): UseAIReturn {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIResponse | null>(null);

  const generate = useCallback(
    async (
      type: AIRequestType,
      context: Record<string, unknown>
    ): Promise<AIResponse | null> => {
      setLoading(true);
      setError(null);
      setResult(null);

      try {
        const currentUser = auth.currentUser;
        if (!currentUser) {
          throw new Error("You must be logged in to use AI features.");
        }

        const idToken = await currentUser.getIdToken();

        const response = await fetch("/api/ai/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ type, context }),
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error(
              `Rate limit reached. Please wait ${data.retryAfter || 60} seconds before trying again.`
            );
          }
          if (response.status === 401) {
            throw new Error("Session expired. Please log in again.");
          }
          if (response.status === 503) {
            throw new Error(
              "AI is temporarily unavailable. All AI providers are offline or not configured."
            );
          }
          throw new Error(data.error || "AI generation failed. Please try again.");
        }

        const aiResult: AIResponse = {
          content: data.content,
          provider: data.provider,
          model: data.model,
          tokens: data.tokens,
          latencyMs: data.latencyMs,
          cached: data.cached || false,
        };

        setResult(aiResult);
        return aiResult;
      } catch (err: unknown) {
        const errorObj = err as Error;
        const errorMsg = errorObj.message || "AI generation failed.";
        setError(errorMsg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setError(null);
    setResult(null);
    setLoading(false);
  }, []);

  return { generate, loading, error, result, reset };
}
