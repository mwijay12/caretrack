"use client";

import { useState, useEffect, useCallback } from "react";
import { useAI } from "@/hooks/useAI";
import { useAuthContext } from "@/context/AuthContext";
import {
  getAISummaries,
  saveAISummary,
  deleteAISummary,
  buildContextSummary,
  AISummary,
} from "@/lib/firebase/aiSummaries";
import { getChildTimeline } from "@/lib/firebase/childTimeline";
import {
  getEducationProfile,
  getTermResults,
} from "@/lib/firebase/education";
import { getCenterSettings } from "@/lib/firebase/settings";
import { logAIGenerate } from "@/lib/audit/logger";
import { differenceInYears, parseISO, format } from "date-fns";
import { Child } from "@/types";
import { AI_SUMMARY_CONFIG } from "@/constants";

export interface UseAISummaryReturn {
  history: AISummary[];
  historyLoading: boolean;
  historyError: string | null;

  generatedContent: string | null;
  generatedProvider: string | null;
  generatedModel: string | null;
  generatedTokens: {
    input: number;
    output: number;
    total: number;
  } | null;
  generatedLatencyMs: number | null;
  generatedAt: string | null;

  generating: boolean;
  generateError: string | null;
  generate: () => Promise<void>;

  saving: boolean;
  save: (finalContent: string) => Promise<boolean>;

  deleting: string | null;
  deleteSummary: (id: string) => Promise<void>;

  clearGenerated: () => void;
  refreshHistory: () => void;
}

export function useAISummary(child: Child): UseAISummaryReturn {
  const { user, profile } = useAuthContext();
  const role = profile?.role || "assistant";
  const { generate: callAI, loading: aiLoading } = useAI();

  const [history, setHistory] = useState<AISummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [generatedProvider, setGeneratedProvider] = useState<string | null>(null);
  const [generatedModel, setGeneratedModel] = useState<string | null>(null);
  const [generatedTokens, setGeneratedTokens] = useState<{
    input: number;
    output: number;
    total: number;
  } | null>(null);
  const [generatedLatencyMs, setGeneratedLatencyMs] = useState<number | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Load history
  useEffect(() => {
    if (!child?.id || !user) {
      setHistoryLoading(false);
      return;
    }
    let cancelled = false;

    async function loadHistory() {
      try {
        setHistoryLoading(true);
        setHistoryError(null);
        const data = await getAISummaries(child.id);
        if (!cancelled) setHistory(data);
      } catch (err: unknown) {
        const errorObj = err as Error;
        if (!cancelled) {
          setHistoryError(errorObj.message || "Failed to load history.");
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [child?.id, user, historyRefresh]);

  // Assemble context for AI
  const assembleContext = useCallback(async () => {
    const [timelineEvents, eduProfile, termResults, centerSettings] = await Promise.all([
      getChildTimeline(child.id).catch(() => []),
      getEducationProfile(child.id).catch(() => null),
      getTermResults(child.id).catch(() => []),
      getCenterSettings().catch(() => null),
    ]);

    let age: number | null = null;
    const dobStr = child.dob || child.dateOfBirth;
    if (dobStr) {
      try {
        age = differenceInYears(new Date(), parseISO(dobStr));
      } catch {
        age = null;
      }
    }

    let admissionDate = "Not recorded";
    if (child.admissionDate) {
      try {
        admissionDate = format(parseISO(child.admissionDate), "dd MMMM yyyy");
      } catch {
        admissionDate = child.admissionDate;
      }
    }

    const latestTerm = termResults[0] || null;
    const recentEvents = timelineEvents
      .slice(0, AI_SUMMARY_CONFIG.MAX_TIMELINE_EVENTS)
      .map((e) => ({
        type: e.type,
        title: e.title,
        description: e.description || "",
        eventDate: e.eventDate,
      }));

    return {
      context: {
        childName: child.fullName || child.name || "Unknown",
        age,
        gender: child.gender || "Not recorded",
        admissionDate,
        educationLevel: child.educationLevel || eduProfile?.currentGrade || "Not recorded",
        enrollmentStatus: eduProfile?.status || "",
        schoolName: eduProfile?.schoolName || "",
        gradeClass: eduProfile?.currentGrade || "",
        latestTermScore: latestTerm?.overallScore,
        latestTermGrade: latestTerm?.overallGrade,
        healthNotes: (child.healthNotes || child.healthInfo || "").slice(0, 300).trim(),
        status: child.status || "active",
        timelineEvents: recentEvents,
        centerName: centerSettings?.centerName || "Children's Home Center",
      },
      meta: {
        timelineCount: recentEvents.length,
        hasEducation: !!eduProfile?.schoolName,
        hasTermResults: !!latestTerm,
      },
    };
  }, [child]);

  // Generate narrative
  const generate = useCallback(async () => {
    setGenerateError(null);
    setGeneratedContent(null);

    try {
      const { context } = await assembleContext();
      const result = await callAI("progress_narrative", context);

      if (!result) {
        setGenerateError("AI generation failed. Please try again.");
        return;
      }

      setGeneratedContent(result.content);
      setGeneratedProvider(result.provider);
      setGeneratedModel(result.model);
      setGeneratedTokens(result.tokens);
      setGeneratedLatencyMs(result.latencyMs);
      setGeneratedAt(new Date().toISOString());

      if (user) {
        logAIGenerate(
          {
            id: user.uid,
            name: profile?.name || user.email || "Unknown User",
            role: role || "manager",
          },
          { id: child.id, name: child.fullName || child.name || "Child" },
          result.provider,
          result.tokens.total
        );
      }
    } catch (err: unknown) {
      const errorObj = err as Error;
      setGenerateError(errorObj.message || "Failed to generate summary.");
    }
  }, [assembleContext, callAI, user, profile, role, child]);

  // Save narrative
  const save = useCallback(
    async (finalContent: string): Promise<boolean> => {
      if (
        !generatedContent ||
        !generatedProvider ||
        !generatedModel ||
        !generatedTokens ||
        !generatedAt ||
        !user
      ) {
        return false;
      }

      setSaving(true);
      try {
        const wasEdited = finalContent.trim() !== generatedContent.trim();
        const { meta } = await assembleContext();

        const contextSummary = buildContextSummary(
          meta.timelineCount,
          meta.hasEducation,
          meta.hasTermResults
        );

        await saveAISummary(child.id, {
          content: finalContent.trim(),
          rawContent: generatedContent,
          wasEdited,
          provider: generatedProvider,
          model: generatedModel,
          tokens: generatedTokens,
          latencyMs: generatedLatencyMs || 0,
          generatedAt,
          savedAt: new Date().toISOString(),
          generatedBy: user.uid,
          generatedByName: profile?.name || user.email || "Unknown User",
          childName: child.fullName || child.name || "Child",
          contextSummary,
        });

        setHistoryRefresh((n) => n + 1);
        return true;
      } catch {
        return false;
      } finally {
        setSaving(false);
      }
    },
    [
      generatedContent,
      generatedProvider,
      generatedModel,
      generatedTokens,
      generatedLatencyMs,
      generatedAt,
      user,
      profile,
      child,
      assembleContext,
    ]
  );

  // Delete summary
  const deleteSummary = useCallback(
    async (id: string): Promise<void> => {
      setDeleting(id);
      try {
        await deleteAISummary(child.id, id);
        setHistory((prev) => prev.filter((s) => s.id !== id));
      } catch (err: unknown) {
        throw err;
      } finally {
        setDeleting(null);
      }
    },
    [child.id]
  );

  const clearGenerated = useCallback(() => {
    setGeneratedContent(null);
    setGeneratedProvider(null);
    setGeneratedModel(null);
    setGeneratedTokens(null);
    setGeneratedLatencyMs(null);
    setGeneratedAt(null);
    setGenerateError(null);
  }, []);

  const refreshHistory = useCallback(() => {
    setHistoryRefresh((n) => n + 1);
  }, []);

  return {
    history,
    historyLoading,
    historyError,
    generatedContent,
    generatedProvider,
    generatedModel,
    generatedTokens,
    generatedLatencyMs,
    generatedAt,
    generating: aiLoading,
    generateError,
    generate,
    saving,
    save,
    deleting,
    deleteSummary,
    clearGenerated,
    refreshHistory,
  };
}
