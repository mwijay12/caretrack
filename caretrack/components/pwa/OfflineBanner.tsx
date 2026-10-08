"use client";

import { useState, useEffect } from "react";
import { WifiOff, X, CheckCircle2 } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { cn } from "@/lib/utils";

import Link from "next/link";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { ROUTES } from "@/constants";

import { useLanguage } from "@/context/LanguageContext";

export default function OfflineBanner() {
  const { isOnline, wasOffline } = useNetworkStatus();
  const { counts } = useOfflineQueue();
  const { isSwahili } = useLanguage();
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
          "bg-blue-600 text-white shadow-md",
          "animate-in slide-in-from-top duration-300"
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-100" />
          <span>{isSwahili ? "Umerudi Mtandaoni!" : "You're back online!"}</span>
          <span className="text-blue-100 font-normal hidden sm:inline">
            {isSwahili
              ? "Inasawazisha mabadiliko ya ndani na Cloud Database..."
              : "Syncing queued changes with cloud..."}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.SYNC}
            className="text-xs text-white underline hover:text-blue-100 font-medium"
          >
            {isSwahili ? "Hali ya Usawazishaji" : "View Sync Status"}
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 rounded hover:bg-blue-700 transition-colors shrink-0 cursor-pointer"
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
        <WifiOff className="w-4 h-4 shrink-0 text-amber-100 animate-pulse" />
        <span>{isSwahili ? "Uko Nje ya Mtandao (Offline)" : "Working Offline"}</span>
        <span className="text-amber-100 font-normal hidden sm:inline">
          {pendingCount > 0
            ? isSwahili
              ? `Mabadiliko ${pendingCount} yamehifadhiwa kwenye kumbukumbu ya kifaa.`
              : `${pendingCount} change${pendingCount === 1 ? "" : "s"} saved locally.`
            : isSwahili
            ? "Data zilizosomwa zinapatikana kutoka kwenye hifadhi ya ndani (IndexedDB)."
            : "Previously loaded records available from cache."}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Link
          href={ROUTES.SYNC}
          className="text-xs text-white underline hover:text-amber-100 font-medium"
        >
          {pendingCount > 0
            ? isSwahili ? `Foleni (${pendingCount})` : `Queue (${pendingCount})`
            : isSwahili ? "Hali ya Sync" : "Sync Status"}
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
