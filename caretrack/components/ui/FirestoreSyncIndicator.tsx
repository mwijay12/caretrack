"use client";

import { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { useFirestoreConnection } from "@/hooks/useFirestoreConnection";
import { cn } from "@/lib/utils";

export default function FirestoreSyncIndicator() {
  const { isConnected, isSyncing, lastSyncedAt } = useFirestoreConnection();
  const [timeAgo, setTimeAgo] = useState<string>("");

  useEffect(() => {
    if (!lastSyncedAt) return;

    const update = () => {
      setTimeAgo(formatDistanceToNow(lastSyncedAt, { addSuffix: true }));
    };

    update();
    const interval = setInterval(update, 30_000);
    return () => clearInterval(interval);
  }, [lastSyncedAt]);

  const dotState = !isConnected ? "offline" : isSyncing ? "syncing" : "live";

  const dotConfig = {
    live: {
      color: "bg-emerald-500",
      label: "Live",
      tooltip: `Data is live${lastSyncedAt ? ` · Synced ${timeAgo}` : ""}`,
    },
    syncing: {
      color: "bg-amber-400",
      label: "Syncing",
      tooltip: "Syncing changes to cloud...",
    },
    offline: {
      color: "bg-gray-400",
      label: "Cached",
      tooltip: "Showing cached data · Offline",
    },
  }[dotState];

  return (
    <div
      className="flex items-center gap-1.5 cursor-default px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
      title={dotConfig.tooltip}
      aria-label={dotConfig.tooltip}
    >
      <div className="relative flex items-center justify-center">
        <div
          className={cn(
            "w-2 h-2 rounded-full",
            dotConfig.color,
            dotState === "syncing" && "animate-pulse"
          )}
        />
        {dotState === "live" && (
          <div
            className={cn(
              "absolute w-2 h-2 rounded-full bg-emerald-400 opacity-40 animate-ping"
            )}
          />
        )}
      </div>

      <span className="hidden sm:inline text-[10px] text-muted-foreground font-medium select-none">
        {dotConfig.label}
      </span>
    </div>
  );
}
