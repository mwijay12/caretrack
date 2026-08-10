"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getAllOperations,
  clearCompleted,
  clearFailed,
  deleteOperation,
  getQueueCounts,
} from "@/lib/offline/queue";
import {
  processPendingQueue,
  forceApplyConflict,
  SyncResult,
} from "@/lib/offline/sync";
import { QueuedOperation } from "@/lib/offline/queuedOperations";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSyncHistory } from "@/hooks/useSyncHistory";
import { COMPLETED_OP_TTL_MS } from "@/constants";
import { toast } from "sonner";

export interface UseOfflineQueueReturn {
  operations: QueuedOperation[];
  counts: {
    pending: number;
    processing: number;
    failed: number;
    conflict: number;
    completed: number;
    total: number;
  };
  loading: boolean;
  syncing: boolean;
  lastSyncResult: SyncResult | null;

  syncNow: () => Promise<void>;
  clearCompleted: () => Promise<void>;
  clearFailed: () => Promise<void>;
  discardOperation: (id: string) => Promise<void>;
  resolveConflict: (
    operation: QueuedOperation,
    resolution: "overwrite" | "discard"
  ) => Promise<void>;
  refresh: () => void;
}

export function useOfflineQueue(): UseOfflineQueueReturn {
  const { isOnline } = useNetworkStatus();
  const { addEntry: addSyncHistoryEntry } = useSyncHistory();
  const [operations, setOperations] = useState<QueuedOperation[]>([]);
  const [counts, setCounts] = useState({
    pending: 0,
    processing: 0,
    failed: 0,
    conflict: 0,
    completed: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const syncInProgress = useRef(false);

  const loadQueue = useCallback(async () => {
    try {
      const [ops, countsData] = await Promise.all([
        getAllOperations(),
        getQueueCounts(),
      ]);
      setOperations(ops);
      setCounts(countsData);
    } catch (err) {
      console.error("Failed to load queue:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue, refreshTrigger]);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  // Auto-clear completed operations older than 24 hours (once on mount)
  useEffect(() => {
    async function autoCleanup() {
      try {
        const all = await getAllOperations();
        const now = Date.now();
        const oldCompleted = all.filter((op) => {
          if (op.status !== "completed") return false;
          const completedTime = op.lastAttemptAt
            ? new Date(op.lastAttemptAt).getTime()
            : 0;
          return now - completedTime > COMPLETED_OP_TTL_MS;
        });

        for (const op of oldCompleted) {
          await deleteOperation(op.id);
        }

        if (oldCompleted.length > 0) {
          console.log(
            `[Queue] Auto-cleared ${oldCompleted.length} old completed operations`
          );
          refresh();
        }
      } catch (err) {
        console.warn("Auto-cleanup failed:", err);
      }
    }

    autoCleanup();
  }, [refresh]);

  // Auto-sync when network restores
  useEffect(() => {
    if (!isOnline || syncing || syncInProgress.current) {
      return;
    }

    if (counts.pending === 0 && counts.failed === 0) {
      return;
    }

    const autoSync = async () => {
      if (syncInProgress.current) return;
      syncInProgress.current = true;
      setSyncing(true);

      try {
        const result = await processPendingQueue();
        setLastSyncResult(result);
        addSyncHistoryEntry(result, "auto");

        if (result.succeeded > 0) {
          toast.success(
            `✅ ${result.succeeded} queued change${result.succeeded === 1 ? "" : "s"} synced to cloud!`
          );
        }
        if (result.conflicts > 0) {
          toast.warning(
            `⚠️ ${result.conflicts} conflict${result.conflicts === 1 ? "" : "s"} need manual resolution.`
          );
        }
        if (result.failed > 0) {
          toast.error(`❌ ${result.failed} operation(s) failed to sync.`);
        }
      } catch (err) {
        console.error("Auto-sync failed:", err);
      } finally {
        syncInProgress.current = false;
        setSyncing(false);
        refresh();
      }
    };

    const timer = setTimeout(autoSync, 1500);
    return () => clearTimeout(timer);
  }, [isOnline, counts.pending, counts.failed, syncing, refresh, addSyncHistoryEntry]);

  const syncNow = useCallback(async () => {
    if (!isOnline) {
      toast.error("Cannot sync — no internet connection.");
      return;
    }
    if (syncInProgress.current) return;

    syncInProgress.current = true;
    setSyncing(true);

    try {
      const result = await processPendingQueue();
      setLastSyncResult(result);
      addSyncHistoryEntry(result, "manual");

      const total = result.succeeded + result.failed + result.conflicts;
      if (total === 0) {
        toast.info("No pending operations to sync.");
      } else if (result.succeeded === total) {
        toast.success(`All ${total} operations synced successfully!`);
      } else {
        toast.warning(
          `Synced ${result.succeeded} of ${total}. Check queue status for details.`
        );
      }
    } catch (err: unknown) {
      const errorObj = err as Error;
      toast.error("Sync failed: " + (errorObj.message || "Unknown error"));
    } finally {
      syncInProgress.current = false;
      setSyncing(false);
      refresh();
    }
  }, [isOnline, refresh, addSyncHistoryEntry]);

  const clearCompletedOps = useCallback(async () => {
    await clearCompleted();
    refresh();
  }, [refresh]);

  const clearFailedOps = useCallback(async () => {
    await clearFailed();
    refresh();
  }, [refresh]);

  const discardOperation = useCallback(
    async (id: string) => {
      await deleteOperation(id);
      refresh();
      toast.info("Operation discarded from queue.");
    },
    [refresh]
  );

  const resolveConflict = useCallback(
    async (
      operation: QueuedOperation,
      resolution: "overwrite" | "discard"
    ) => {
      if (resolution === "overwrite") {
        try {
          await forceApplyConflict(operation);
          toast.success("Local change applied — server version overwritten.");
        } catch (err: unknown) {
          const errorObj = err as Error;
          toast.error("Failed to apply: " + errorObj.message);
        }
      } else {
        await deleteOperation(operation.id);
        toast.info("Local change discarded — kept server version.");
      }
      refresh();
    },
    [refresh]
  );

  return {
    operations,
    counts,
    loading,
    syncing,
    lastSyncResult,
    syncNow,
    clearCompleted: clearCompletedOps,
    clearFailed: clearFailedOps,
    discardOperation,
    resolveConflict,
    refresh,
  };
}
