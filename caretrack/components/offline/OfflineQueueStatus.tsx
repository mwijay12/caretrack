"use client";

import { useState } from "react";
import {
  WifiOff,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Trash2,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import QueuedOperationRow from "./QueuedOperationRow";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { cn } from "@/lib/utils";

export default function OfflineQueueStatus() {
  const { isOnline } = useNetworkStatus();
  const {
    operations,
    counts,
    loading,
    syncing,
    syncNow,
    clearCompleted,
    clearFailed,
    discardOperation,
    resolveConflict,
  } = useOfflineQueue();

  const [expanded, setExpanded] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  const hasVisibleOps =
    counts.pending > 0 ||
    counts.failed > 0 ||
    counts.conflict > 0 ||
    counts.processing > 0;

  const hasCompletedOps = counts.completed > 0;

  if (loading || (!hasVisibleOps && !hasCompletedOps) || dismissed) {
    return null;
  }

  const totalActive =
    counts.pending + counts.processing + counts.failed + counts.conflict;

  const visibleOps = operations.filter(
    (op) => op.status !== "completed" || hasCompletedOps
  );

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)]">
      <div className="bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
        {/* Header */}
        <div
          className={cn(
            "flex items-center justify-between px-4 py-3",
            totalActive > 0
              ? "bg-amber-50 border-b border-amber-100"
              : "bg-emerald-50 border-b border-emerald-100"
          )}
        >
          <div className="flex items-center gap-2">
            {syncing ? (
              <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
            ) : !isOnline ? (
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
            ) : totalActive > 0 ? (
              <RefreshCw className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            )}

            <span className="text-xs font-bold text-gray-800">
              {syncing
                ? "Syncing..."
                : !isOnline
                ? "Offline Queue"
                : totalActive > 0
                ? "Pending Sync"
                : "All Synced"}
            </span>

            {totalActive > 0 && (
              <Badge
                variant="outline"
                className="text-[10px] bg-amber-100 text-amber-700 border-amber-200"
              >
                {totalActive}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            {isOnline && totalActive > 0 && (
              <button
                onClick={syncNow}
                disabled={syncing}
                className="text-[10px] text-brand-600 hover:text-brand-700 font-semibold px-1.5 py-0.5 rounded hover:bg-brand-50 transition-colors"
              >
                Sync Now
              </button>
            )}

            <button
              onClick={() => setExpanded((e) => !e)}
              className="p-1 rounded hover:bg-gray-100 transition-colors"
            >
              {expanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
              )}
            </button>

            {totalActive === 0 && (
              <button
                onClick={() => setDismissed(true)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-gray-400" />
              </button>
            )}
          </div>
        </div>

        {/* Operations list */}
        {expanded && visibleOps.length > 0 && (
          <>
            <ScrollArea className="max-h-48">
              <div className="px-4 divide-y divide-gray-50">
                {visibleOps.map((op) => (
                  <QueuedOperationRow
                    key={op.id}
                    operation={op}
                    onDiscard={discardOperation}
                    onResolveConflict={resolveConflict}
                  />
                ))}
              </div>
            </ScrollArea>

            {(counts.completed > 0 || counts.failed > 0) && (
              <>
                <Separator />
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50">
                  {counts.completed > 0 && (
                    <button
                      onClick={clearCompleted}
                      className="text-[10px] text-muted-foreground hover:text-gray-700 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      Clear {counts.completed} completed
                    </button>
                  )}
                  {counts.failed > 0 && (
                    <button
                      onClick={clearFailed}
                      className="text-[10px] text-red-500 hover:text-red-700 flex items-center gap-1 ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear failed
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {expanded && visibleOps.length === 0 && (
          <div className="px-4 py-4 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-xs text-emerald-700 font-semibold">
              All changes synced!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
