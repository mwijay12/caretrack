"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ChevronDown, ChevronRight, User, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AuditDiffView from "./AuditDiffView";
import { AuditLogEntry as AuditLogEntryType } from "@/types";
import { ACTION_CONFIG, CATEGORY_CONFIG } from "@/lib/audit/auditHelpers";
import { cn } from "@/lib/utils";

interface AuditLogEntryProps {
  entry: AuditLogEntryType;
}

export default function AuditLogEntry({ entry }: AuditLogEntryProps) {
  const [expanded, setExpanded] = useState(false);

  const actionConfig = ACTION_CONFIG[entry.action];
  const categoryConfig =
    CATEGORY_CONFIG[entry.category] || CATEGORY_CONFIG["settings"];

  const hasDiff =
    entry.diff && Object.keys(entry.diff.after || {}).length > 0;

  const formattedTime = (() => {
    try {
      return format(parseISO(entry.timestamp), "dd MMM yyyy · HH:mm:ss");
    } catch {
      return entry.timestamp;
    }
  })();

  return (
    <div
      className={cn(
        "border-b border-gray-100 last:border-0",
        "hover:bg-gray-50/50 transition-colors duration-100"
      )}
    >
      {/* Main row */}
      <div
        className={cn(
          "flex items-start gap-3 px-4 py-3.5",
          hasDiff && "cursor-pointer"
        )}
        onClick={() => hasDiff && setExpanded((e) => !e)}
      >
        {/* Expand toggle */}
        <div className="mt-0.5 shrink-0">
          {hasDiff ? (
            expanded ? (
              <ChevronDown className="w-4 h-4 text-brand-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )
          ) : (
            <div className="w-4 h-4 flex items-center justify-center">
              <div
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  actionConfig?.severity === "danger"
                    ? "bg-red-500"
                    : actionConfig?.severity === "warning"
                    ? "bg-amber-500"
                    : actionConfig?.severity === "success"
                    ? "bg-emerald-500"
                    : "bg-blue-400"
                )}
              />
            </div>
          )}
        </div>

        {/* Icon */}
        <span className="p-1 rounded-md bg-gray-100 text-gray-500 shrink-0 mt-0.5">
          <FileText className="w-3.5 h-3.5" />
        </span>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Action badge */}
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] font-semibold shrink-0",
                  actionConfig?.badgeClass ||
                    "bg-gray-100 text-gray-600 border-gray-200"
                )}
              >
                {actionConfig?.label || entry.action}
              </Badge>

              {/* Category badge */}
              <Badge
                variant="outline"
                className={cn("text-[10px] shrink-0", categoryConfig.badgeClass)}
              >
                {categoryConfig.label}
              </Badge>

              {/* Has diff indicator */}
              {hasDiff && (
                <span className="text-[10px] text-brand-600 font-medium">
                  {expanded ? "Hide changes" : "View changes"}
                </span>
              )}
            </div>

            {/* Timestamp */}
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
              <Clock className="w-3 h-3" />
              <span>{formattedTime}</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs font-medium text-gray-900 mt-1 leading-relaxed">
            {entry.description}
          </p>

          {/* Actor + target */}
          <div className="flex items-center gap-3 mt-1.5 flex-wrap text-[11px]">
            <div className="flex items-center gap-1 text-gray-600">
              <User className="w-3 h-3 text-gray-400" />
              <span className="font-semibold text-gray-800">
                {entry.actorName}
              </span>
              <span className="text-gray-400 capitalize">
                ({entry.actorRole})
              </span>
            </div>
            {entry.targetName && (
              <div className="flex items-center gap-1 text-gray-600">
                <span className="text-gray-300">·</span>
                <span className="text-gray-500">
                  Target:{" "}
                  <span className="font-medium text-gray-700">
                    {entry.targetName}
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* Expanded diff */}
          {expanded && hasDiff && entry.diff && (
            <AuditDiffView diff={entry.diff} />
          )}
        </div>
      </div>
    </div>
  );
}
