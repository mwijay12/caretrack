"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2, User, Calendar, FileText, Pencil } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import AIProviderBadge from "./AIProviderBadge";
import { AISummary } from "@/lib/firebase/aiSummaries";

interface NarrativeCardProps {
  summary: AISummary;
  isManager: boolean;
  isDeleting: boolean;
  onDelete: (id: string) => void;
}

const PREVIEW_LENGTH = 180;

export default function NarrativeCard({
  summary,
  isManager,
  isDeleting,
  onDelete,
}: NarrativeCardProps) {
  const [expanded, setExpanded] = useState(false);

  const isLong = summary.content.length > PREVIEW_LENGTH;
  const displayText =
    !expanded && isLong
      ? summary.content.slice(0, PREVIEW_LENGTH) + "..."
      : summary.content;

  const formattedDate = (() => {
    try {
      return format(parseISO(summary.savedAt), "dd MMM yyyy 'at' HH:mm");
    } catch {
      return summary.savedAt;
    }
  })();

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition-all shadow-2xs min-w-0 max-w-full overflow-hidden">
      <div className="flex items-start justify-between gap-2 mb-2 flex-wrap min-w-0">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <AIProviderBadge
            provider={summary.provider}
            model={summary.model}
            size="xs"
          />

          {summary.wasEdited && (
            <Badge
              variant="outline"
              className="text-[9px] bg-amber-50 text-amber-700 border-amber-200 gap-0.5 shrink-0"
            >
              <Pencil className="w-2.5 h-2.5" />
              Edited
            </Badge>
          )}
        </div>

        {isManager && (
          <button
            onClick={() => onDelete(summary.id)}
            disabled={isDeleting}
            className="p-1 rounded hover:bg-red-50 transition-colors text-gray-300 hover:text-red-500 shrink-0"
            title="Delete summary"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap break-words min-w-0">
        {displayText}
      </p>

      {isLong && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-2 text-[10px] text-brand-600 hover:text-brand-700 font-semibold flex items-center gap-0.5"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3" />
              Show less
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              Read full summary
            </>
          )}
        </button>
      )}

      <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-1 min-w-0">
        <div className="flex items-center justify-between flex-wrap gap-2 text-[10px] text-muted-foreground min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <User className="w-3 h-3 text-gray-400 shrink-0" />
            <span className="truncate">Saved by {summary.generatedByName}</span>
          </div>
        </div>
        {summary.contextSummary && (
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground min-w-0">
            <FileText className="w-3 h-3 text-gray-400 shrink-0" />
            <span className="break-words min-w-0 truncate">{summary.contextSummary}</span>
          </div>
        )}
      </div>
    </div>
  );
}
