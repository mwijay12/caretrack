"use client";

import { useState, useEffect } from "react";

export interface NetworkStatus {
  isOnline: boolean;
  wasOffline: boolean; // true briefly after coming back online
  connectionType: string | null;
}

export function useNetworkStatus(): NetworkStatus {
  // Start with true — SSR assumption
  const [isOnline, setIsOnline] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    // Set initial state from browser
    if (typeof window !== "undefined") {
      setIsOnline(window.navigator.onLine);
    }

    const handleOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
      // Reset wasOffline after 4 seconds
      const timer = setTimeout(() => setWasOffline(false), 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Get connection type if available
  const connectionType =
    typeof window !== "undefined" && "connection" in window.navigator
      ? (
          window.navigator as Navigator & {
            connection?: { effectiveType?: string };
          }
        ).connection?.effectiveType ?? null
      : null;

  return { isOnline, wasOffline, connectionType };
}
