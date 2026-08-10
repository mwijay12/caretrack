"use client";

import { AuditDiff } from "@/types";
import { formatDiffValue, FIELD_LABELS } from "@/lib/audit/diffGenerator";
import { cn } from "@/lib/utils";

interface AuditDiffViewProps {
  diff: AuditDiff;
}

export default function AuditDiffView({ diff }: AuditDiffViewProps) {
  const changedFields = Object.keys(diff.after || {});

  if (changedFields.length === 0) return null;

  return (
    <div className="mt-3 border border-gray-100 rounded-lg overflow-hidden bg-white shadow-xs">
      {/* Header */}
      <div className="flex items-center bg-gray-50 border-b border-gray-100 px-3 py-1.5">
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
          Changed Fields
        </span>
        <span className="ml-auto text-[10px] text-muted-foreground">
          {changedFields.length} field{changedFields.length === 1 ? "" : "s"} changed
        </span>
      </div>

      {/* Diff table */}
      <div className="divide-y divide-gray-50">
        {changedFields.map((field) => {
          const before = formatDiffValue(diff.before?.[field]);
          const after = formatDiffValue(diff.after?.[field]);
          const label = FIELD_LABELS[field] || field;

          return (
            <div
              key={field}
              className="flex items-start gap-2 px-3 py-2 text-xs"
            >
              {/* Field name */}
              <span className="text-muted-foreground w-28 shrink-0 pt-0.5 font-medium">
                {label}
              </span>

              {/* Before */}
              <div className="flex-1 min-w-0">
                <span
                  className={cn(
                    "inline-block px-1.5 py-0.5 rounded text-[11px]",
                    "bg-red-50 text-red-700 line-through border border-red-100",
                    "max-w-full truncate"
                  )}
                  title={before}
                >
                  {before}
                </span>
              </div>

              {/* Arrow */}
              <span className="text-gray-400 shrink-0 pt-0.5 font-bold">
                →
              </span>

              {/* After */}
              <div className="flex-1 min-w-0">
                <span
                  className={cn(
                    "inline-block px-1.5 py-0.5 rounded text-[11px]",
                    "bg-emerald-50 text-emerald-700 font-medium border border-emerald-100",
                    "max-w-full truncate"
                  )}
                  title={after}
                >
                  {after}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
