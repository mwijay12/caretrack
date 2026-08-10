"use client";

import {
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Trash2,
  WifiOff,
} from "lucide-react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import QueuedOperationRow from "./QueuedOperationRow";
import ConflictDetailCard from "./ConflictDetailCard";
import RetryButton from "./RetryButton";
import SyncHistoryLog from "./SyncHistoryLog";
import OfflineCapabilityGuide from "./OfflineCapabilityGuide";
import QueueEmptyState from "./QueueEmptyState";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useSyncHistory } from "@/hooks/useSyncHistory";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { cn } from "@/lib/utils";

export default function SyncStatusPage() {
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
    refresh,
  } = useOfflineQueue();

  const { history, clearHistory } = useSyncHistory();

  const conflictOps = operations.filter((op) => op.status === "conflict");
  const failedOps = operations.filter((op) => op.status === "failed");
  const completedOps = operations.filter((op) => op.status === "completed");

  const isEmpty = operations.length === 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Offline Sync Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage pending offline operations, resolve conflicts, and view sync history
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading || syncing}
            className="h-9 text-xs"
          >
            <RefreshCw
              className={cn("w-3.5 h-3.5 mr-1.5", (loading || syncing) && "animate-spin")}
            />
            Refresh
          </Button>

          <Button
            onClick={syncNow}
            disabled={
              !isOnline ||
              syncing ||
              (counts.pending === 0 && counts.failed === 0)
            }
            className="h-9 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white gap-1.5"
          >
            {syncing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Sync Now
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Offline banner */}
      {!isOnline && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <WifiOff className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              Working Offline
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              All child and staff profile modifications are saved locally and will sync automatically when internet connectivity restores.
            </p>
          </div>
        </div>
      )}

      {/* Health Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Pending",
            count: counts.pending,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50 border-amber-200",
          },
          {
            label: "Conflicts",
            count: counts.conflict,
            icon: AlertTriangle,
            color: "text-orange-600",
            bg: "bg-orange-50 border-orange-200",
          },
          {
            label: "Failed",
            count: counts.failed,
            icon: XCircle,
            color: "text-red-600",
            bg: "bg-red-50 border-red-200",
          },
          {
            label: "Synced",
            count: counts.completed,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50 border-emerald-200",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className={cn(
                "border shadow-sm",
                stat.count > 0 && stat.label !== "Synced" ? stat.bg : "border-gray-200"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      stat.count > 0 && stat.label !== "Synced"
                        ? stat.color
                        : "text-muted-foreground"
                    )}
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {stat.label}
                  </span>
                </div>
                <p className="text-2xl font-black text-gray-900">{stat.count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Tabs / Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {isEmpty && !loading ? (
            <QueueEmptyState isOnline={isOnline} />
          ) : (
            <Tabs defaultValue="all" className="space-y-4">
              <TabsList className="bg-gray-100 border border-gray-200 p-1 h-auto rounded-xl flex-wrap">
                <TabsTrigger
                  value="all"
                  className="text-xs px-3 py-1.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  All Operations ({operations.length})
                </TabsTrigger>

                {conflictOps.length > 0 && (
                  <TabsTrigger
                    value="conflicts"
                    className="text-xs px-3 py-1.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-orange-700 font-semibold"
                  >
                    ⚡ Conflicts ({conflictOps.length})
                  </TabsTrigger>
                )}

                {failedOps.length > 0 && (
                  <TabsTrigger
                    value="failed"
                    className="text-xs px-3 py-1.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-red-700 font-semibold"
                  >
                    ✗ Failed ({failedOps.length})
                  </TabsTrigger>
                )}

                <TabsTrigger
                  value="completed"
                  className="text-xs px-3 py-1.5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-emerald-700"
                >
                  ✓ Synced ({completedOps.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all">
                <Card className="border shadow-sm">
                  <CardContent className="p-0">
                    <ScrollArea className="h-80">
                      <div className="px-4 divide-y divide-gray-50">
                        {operations.map((op) => (
                          <QueuedOperationRow
                            key={op.id}
                            operation={op}
                            onDiscard={discardOperation}
                            onResolveConflict={resolveConflict}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="conflicts">
                <div className="space-y-4">
                  {conflictOps.map((op) => (
                    <ConflictDetailCard
                      key={op.id}
                      operation={op}
                      onResolve={resolveConflict}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="failed">
                <Card className="border shadow-sm">
                  <CardContent className="p-0">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {failedOps.length} failed operation{failedOps.length === 1 ? "" : "s"}
                      </span>
                      <button
                        onClick={clearFailed}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium"
                      >
                        <Trash2 className="w-3 h-3" />
                        Clear Failed
                      </button>
                    </div>
                    <div className="px-4 divide-y divide-gray-50">
                      {failedOps.map((op) => (
                        <div key={op.id} className="py-2.5 flex items-center justify-between gap-3">
                          <QueuedOperationRow
                            operation={op}
                            onDiscard={discardOperation}
                            onResolveConflict={resolveConflict}
                          />
                          <RetryButton operation={op} onRetried={refresh} />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="completed">
                <Card className="border shadow-sm">
                  <CardContent className="p-0">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {completedOps.length} completed operation{completedOps.length === 1 ? "" : "s"}
                      </span>
                      <button
                        onClick={clearCompleted}
                        className="text-xs text-muted-foreground hover:text-gray-700 font-medium"
                      >
                        Clear Completed
                      </button>
                    </div>
                    <ScrollArea className="h-64">
                      <div className="px-4 divide-y divide-gray-50">
                        {completedOps.map((op) => (
                          <QueuedOperationRow
                            key={op.id}
                            operation={op}
                            onDiscard={discardOperation}
                            onResolveConflict={resolveConflict}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}

          {/* Sync History */}
          <SyncHistoryLog history={history} onClear={clearHistory} />
        </div>

        {/* Right column — Offline Guide */}
        <div>
          <OfflineCapabilityGuide />
        </div>
      </div>
    </div>
  );
}
