"use client";

import { format, parseISO } from "date-fns";
import { History, CheckCircle2, XCircle, AlertTriangle, Zap, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SyncHistoryEntry } from "@/hooks/useSyncHistory";
import { cn } from "@/lib/utils";

interface SyncHistoryLogProps {
  history: SyncHistoryEntry[];
  onClear: () => void;
}

export default function SyncHistoryLog({
  history,
  onClear,
}: SyncHistoryLogProps) {
  if (history.length === 0) {
    return (
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <History className="w-4 h-4 text-brand-600" />
            Sync History Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground text-center py-6">
            No sync history recorded yet. Runs are logged after each automatic or manual sync.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <History className="w-4 h-4 text-brand-600" />
            Sync History Log
            <Badge variant="outline" className="text-[10px] bg-gray-100 text-gray-600 border-gray-200">
              Last {history.length}
            </Badge>
          </CardTitle>
          <button
            onClick={onClear}
            className="text-xs text-muted-foreground hover:text-gray-700 hover:underline"
          >
            Clear Log
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="divide-y divide-gray-50">
          {history.map((entry) => {
            const allSucceeded = entry.failed === 0 && entry.conflicts === 0;
            const hasIssues = entry.failed > 0 || entry.conflicts > 0;

            return (
              <div key={entry.id} className="flex items-start gap-3 px-4 py-3">
                <div className="mt-0.5 shrink-0">
                  {allSucceeded ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : hasIssues ? (
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-gray-800">
                      {entry.processed} operation{entry.processed === 1 ? "" : "s"} processed
                    </span>

                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[9px]",
                        entry.triggerType === "manual"
                          ? "bg-blue-50 text-blue-600 border-blue-200"
                          : "bg-gray-100 text-gray-500 border-gray-200"
                      )}
                    >
                      {entry.triggerType === "manual" ? (
                        <User className="w-2.5 h-2.5 mr-0.5" />
                      ) : (
                        <Zap className="w-2.5 h-2.5 mr-0.5" />
                      )}
                      {entry.triggerType === "manual" ? "Manual" : "Auto"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground flex-wrap">
                    {entry.succeeded > 0 && (
                      <span className="text-emerald-600 font-medium">
                        ✓ {entry.succeeded} synced
                      </span>
                    )}
                    {entry.failed > 0 && (
                      <span className="text-red-600 font-medium">
                        ✗ {entry.failed} failed
                      </span>
                    )}
                    {entry.conflicts > 0 && (
                      <span className="text-orange-600 font-medium">
                        ⚡ {entry.conflicts} conflict{entry.conflicts === 1 ? "" : "s"}
                      </span>
                    )}
                    {entry.skipped > 0 && (
                      <span>{entry.skipped} skipped</span>
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-muted-foreground shrink-0 text-right">
                  <p>{format(parseISO(entry.timestamp), "dd MMM")}</p>
                  <p>{format(parseISO(entry.timestamp), "HH:mm")}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
