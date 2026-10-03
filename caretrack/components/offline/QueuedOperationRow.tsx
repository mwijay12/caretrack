"use client";

import { X, AlertTriangle } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  QueuedOperation,
  OPERATION_CONFIG,
  STATUS_CONFIG,
} from "@/lib/offline/queuedOperations";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface QueuedOperationRowProps {
  operation: QueuedOperation;
  onDiscard: (id: string) => void;
  onResolveConflict: (
    op: QueuedOperation,
    resolution: "overwrite" | "discard"
  ) => void;
}

export default function QueuedOperationRow({
  operation,
  onDiscard,
  onResolveConflict,
}: QueuedOperationRowProps) {
  const { isSwahili } = useLanguage();
  const opConfig = OPERATION_CONFIG[operation.type];
  const statusConfig = STATUS_CONFIG[operation.status];

  const timeAgo = (() => {
    try {
      return format(parseISO(operation.queuedAt), "HH:mm");
    } catch {
      return "";
    }
  })();

  return (
    <div className="flex items-start gap-2 py-2">
      <div className="mt-1.5 shrink-0">
        <div className={cn("w-2 h-2 rounded-full", statusConfig.dot)} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold text-gray-800 truncate">
            {opConfig.label}
          </span>
          <span className="text-xs text-muted-foreground truncate">
            — {operation.entityName}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <Badge
            variant="outline"
            className={cn("text-[9px] h-4 px-1.5", statusConfig.badge)}
          >
            {statusConfig.label}
          </Badge>
          <span className="text-[10px] text-muted-foreground">{timeAgo}</span>
          {operation.attempts > 0 && (
            <span className="text-[10px] text-muted-foreground">
              · {operation.attempts} {isSwahili ? (operation.attempts === 1 ? "jaribio" : "majaribio") : (operation.attempts === 1 ? "attempt" : "attempts")}
            </span>
          )}
        </div>

        {operation.errorMessage && operation.status === "failed" && (
          <p className="text-[10px] text-red-600 mt-0.5 flex items-center gap-1">
            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
            {operation.errorMessage.slice(0, 60)}
          </p>
        )}

        {operation.status === "conflict" && (
          <div className="mt-1.5 space-y-1">
            <p className="text-[10px] text-orange-700 font-medium">
              {isSwahili
                ? "Kumbukumbu ya seva ilisasishwa tangu ulipoweka foleni hii."
                : "Server was updated since you queued this change."}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onResolveConflict(operation, "overwrite")}
                className="text-[10px] px-2 py-0.5 bg-orange-600 text-white rounded font-semibold hover:bg-orange-700 transition-colors"
              >
                {isSwahili ? "Badilisha ya seva" : "Overwrite server"}
              </button>
              <button
                onClick={() => onResolveConflict(operation, "discard")}
                className="text-[10px] px-2 py-0.5 bg-gray-200 text-gray-700 rounded font-semibold hover:bg-gray-300 transition-colors"
              >
                {isSwahili ? "Ondoa yangu" : "Discard mine"}
              </button>
            </div>
          </div>
        )}
      </div>

      {operation.status !== "completed" && operation.status !== "conflict" && (
        <button
          onClick={() => onDiscard(operation.id)}
          className="p-0.5 rounded hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600 shrink-0 mt-0.5"
          title={isSwahili ? "Futa kazi hii" : "Discard operation"}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
