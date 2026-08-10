"use client";

import { Sparkles, Info, RefreshCw } from "lucide-react";
import GenerateNarrativeButton from "./GenerateNarrativeButton";
import NarrativeDisplay from "./NarrativeDisplay";
import NarrativeHistory from "./NarrativeHistory";
import { useAISummary } from "@/hooks/useAISummary";
import { useAuthContext } from "@/context/AuthContext";
import { Child } from "@/types";

interface AIProgressTabProps {
  child: Child;
}

export default function AIProgressTab({ child }: AIProgressTabProps) {
  const { profile } = useAuthContext();
  const isManager = profile?.role === "manager";

  const {
    history,
    historyLoading,
    historyError,
    generatedContent,
    generatedProvider,
    generatedModel,
    generatedTokens,
    generatedLatencyMs,
    generating,
    generateError,
    generate,
    saving,
    save,
    deleting,
    deleteSummary,
    refreshHistory,
  } = useAISummary(child);

  const hasGenerated = !!generatedContent;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3 p-4 bg-gradient-to-r from-brand-50 to-blue-50/50 border border-brand-100 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              AI Progress Narrative Generator
            </h3>
            <p className="text-xs text-muted-foreground">
              Synthesizes admission details, timeline events, health notes & term scores
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={refreshHistory}
            className="p-2 rounded-lg hover:bg-white/80 transition-colors text-muted-foreground"
            title="Refresh history"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {isManager ? (
            <GenerateNarrativeButton
              onGenerate={generate}
              generating={generating}
              hasGenerated={hasGenerated}
            />
          ) : (
            <span className="text-xs text-muted-foreground italic px-2">
              Manager role required to generate new summaries
            </span>
          )}
        </div>
      </div>

      {/* Error Message */}
      {generateError && (
        <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl">
          <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-red-700">Generation Failed</p>
            <p className="text-xs text-red-600 mt-0.5">{generateError}</p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {generating && !generatedContent && (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-white border border-dashed border-brand-200 rounded-xl">
          <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center mb-3 animate-bounce">
            <Sparkles className="w-6 h-6 text-brand-600" />
          </div>
          <p className="text-sm font-bold text-gray-800 mb-1">
            Synthesizing Progress Note...
          </p>
          <p className="text-xs text-muted-foreground max-w-sm">
            Analyzing timeline logs, health notes, and educational term results with AI router...
          </p>
        </div>
      )}

      {/* Generated Narrative Display */}
      {generatedContent &&
        generatedProvider &&
        generatedModel &&
        generatedTokens &&
        generatedLatencyMs !== null && (
          <NarrativeDisplay
            content={generatedContent}
            provider={generatedProvider}
            model={generatedModel}
            tokens={generatedTokens}
            latencyMs={generatedLatencyMs}
            onSave={save}
            onRegenerate={generate}
            saving={saving}
            generating={generating}
          />
        )}

      {/* Empty State when no content generated yet */}
      {!generatedContent && !generating && history.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-white border border-gray-100 rounded-xl p-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center mb-3">
            <Sparkles className="w-6 h-6 text-brand-600" />
          </div>
          <h4 className="text-sm font-bold text-gray-900 mb-1">
            No Progress Summaries Yet
          </h4>
          <p className="text-xs text-muted-foreground max-w-md mb-4">
            Click &quot;Generate AI Progress Note&quot; above to automatically create a 2–3 paragraph case progress summary for {child.fullName || child.name}.
          </p>
          {isManager && (
            <GenerateNarrativeButton
              onGenerate={generate}
              generating={generating}
              hasGenerated={false}
            />
          )}
        </div>
      )}

      {/* History List */}
      <NarrativeHistory
        history={history}
        loading={historyLoading}
        error={historyError}
        isManager={isManager}
        deleting={deleting}
        onDelete={deleteSummary}
      />
    </div>
  );
}
