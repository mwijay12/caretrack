"use client";

import { useState, useEffect, useCallback } from "react";
import { SYNC_HISTORY_KEY, MAX_SYNC_HISTORY } from "@/constants";
import { SyncResult } from "@/lib/offline/sync";

export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  succeeded: number;
  failed: number;
  conflicts: number;
  processed: number;
  skipped: number;
  triggerType: "auto" | "manual";
}

function loadHistory(): SyncHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(SYNC_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: SyncHistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SYNC_HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full or unavailable
  }
}

export interface UseSyncHistoryReturn {
  history: SyncHistoryEntry[];
  addEntry: (result: SyncResult, triggerType: "auto" | "manual") => void;
  clearHistory: () => void;
}

export function useSyncHistory(): UseSyncHistoryReturn {
  const [history, setHistory] = useState<SyncHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const addEntry = useCallback(
    (result: SyncResult, triggerType: "auto" | "manual") => {
      if (result.processed === 0 && result.succeeded === 0) return;

      const entry: SyncHistoryEntry = {
        id: `sync_${Date.now()}`,
        timestamp: new Date().toISOString(),
        succeeded: result.succeeded,
        failed: result.failed,
        conflicts: result.conflicts,
        processed: result.processed,
        skipped: result.skipped,
        triggerType,
      };

      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, MAX_SYNC_HISTORY);
        saveHistory(updated);
        return updated;
      });
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(SYNC_HISTORY_KEY);
  }, []);

  return { history, addEntry, clearHistory };
}
