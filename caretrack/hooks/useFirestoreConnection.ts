"use client";

import { useState, useEffect, useRef } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useAuthContext } from "@/context/AuthContext";

export interface FirestoreConnectionStatus {
  isConnected: boolean;
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  fromCache: boolean;
}

export function useFirestoreConnection(): FirestoreConnectionStatus {
  const { user } = useAuthContext();
  const [isConnected, setIsConnected] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!user) {
      setIsConnected(false);
      setIsSyncing(false);
      return;
    }

    // Lightweight listener on settings collection to track Firestore connectivity & metadata
    const unsubscribe = onSnapshot(
      collection(db, "settings"),
      { includeMetadataChanges: true },
      (snapshot) => {
        const metadata = snapshot.metadata;
        setFromCache(metadata.fromCache);

        if (metadata.fromCache) {
          setIsConnected(false);
          setIsSyncing(false);
        } else if (metadata.hasPendingWrites) {
          setIsConnected(true);
          setIsSyncing(true);
        } else {
          setIsConnected(true);
          setIsSyncing(false);
          setLastSyncedAt(new Date());
        }

        if (syncTimerRef.current) {
          clearTimeout(syncTimerRef.current);
        }
        if (metadata.hasPendingWrites) {
          syncTimerRef.current = setTimeout(() => {
            setIsSyncing(false);
          }, 2000);
        }
      },
      (error) => {
        console.warn("Firestore connection listener warning:", error);
        setIsConnected(false);
        setIsSyncing(false);
      }
    );

    return () => {
      unsubscribe();
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [user]);

  return {
    isConnected,
    isSyncing,
    lastSyncedAt,
    fromCache,
  };
}
