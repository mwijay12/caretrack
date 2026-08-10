"use client";

import { useState, useEffect } from "react";
import { WifiOff, X, CheckCircle2 } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { cn } from "@/lib/utils";

import Link from "next/link";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { ROUTES } from "@/constants";

export default function OfflineBanner() {
  const { isOnline, wasOffline } = useNetworkStatus();
  const { counts } = useOfflineQueue();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setDismissed(false);
      setVisible(true);
    } else if (wasOffline) {
      setDismissed(false);
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [isOnline, wasOffline]);

  if (!visible || dismissed) return null;

  const pendingCount = counts.pending + counts.processing;

  // Back online state
  if (isOnline && wasOffline) {
    return (
      <div
        className={cn(
          "fixed top-0 left-0 right-0 z-[100]",
          "flex items-center justify-between gap-3",
          "px-4 py-2.5",
          "bg-emerald-600 text-white shadow-md",
          "animate-in slide-in-from-top duration-300"
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-100" />
          <span>You&apos;re back online!</span>
          <span className="text-emerald-100 font-normal hidden sm:inline">
            Syncing queued changes with cloud...
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.SYNC}
            className="text-xs text-white underline hover:text-emerald-100 font-medium"
          >
            View Sync Status
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded hover:bg-emerald-700 transition-colors shrink-0 cursor-pointer"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Offline state
  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-[100]",
        "flex items-center justify-between gap-3",
        "px-4 py-2.5",
        "bg-amber-600 text-white shadow-md",
        "animate-in slide-in-from-top duration-300"
      )}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-center gap-2 text-xs font-semibold">
        <WifiOff className="w-4 h-4 shrink-0 text-amber-100" />
        <span>Working Offline</span>
        <span className="text-amber-100 font-normal hidden sm:inline">
          {pendingCount > 0
            ? `${pendingCount} change${pendingCount === 1 ? "" : "s"} saved locally.`
            : "Previously loaded records available from cache."}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Link
          href={ROUTES.SYNC}
          className="text-xs text-white underline hover:text-amber-100 font-medium"
        >
          {pendingCount > 0 ? `Queue (${pendingCount})` : "Sync Status"}
        </Link>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded hover:bg-amber-700 transition-colors shrink-0 cursor-pointer"
          aria-label="Dismiss offline banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
