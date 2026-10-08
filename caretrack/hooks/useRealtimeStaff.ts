"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { StaffProfile } from "@/types";
import { useStaffFilters } from "@/hooks/useStaffFilters";
import { StaffFilterState } from "@/lib/search/searchEngine";
import { useAuthContext } from "@/context/AuthContext";

export interface UseRealtimeStaffReturn {
  allStaff: StaffProfile[];
  filteredStaff: StaffProfile[];
  loading: boolean;
  initialLoad: boolean;
  error: string | null;
  fromCache: boolean;
  filters: StaffFilterState;
  setFilter: <K extends keyof StaffFilterState>(
    key: K,
    value: StaffFilterState[K]
  ) => void;
  resetFilters: () => void;
  activeFilterCount: number;
  availableRoles: string[];
}

export function useRealtimeStaff(): UseRealtimeStaffReturn {
  const { user, isDemo } = useAuthContext();
  const [allStaff, setAllStaff] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    // Guest preview: static sample staff, no Firestore.
    if (isDemo) {
      import("@/lib/demo/mockData").then(({ DEMO_MOCK_STAFF }) => {
        setAllStaff(DEMO_MOCK_STAFF);
        setFromCache(false);
        setError(null);
        setLoading(false);
        setInitialLoad(false);
      });
      return;
    }

    if (!user) {
      setLoading(false);
      setInitialLoad(false);
      return;
    }

    const q = query(
      collection(db, COLLECTIONS.STAFF),
      orderBy("fullName", "asc"),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as StaffProfile[];

        setAllStaff(data);
        setFromCache(snapshot.metadata.fromCache);

        if (loading) {
          setLoading(false);
          setInitialLoad(false);
        }
        setError(null);
      },
      (err) => {
        console.error("useRealtimeStaff error:", err);
        setError("Failed to load staff. " + err.message);
        setLoading(false);
        setInitialLoad(false);
      }
    );

    return () => unsubscribe();
  }, [user, isDemo]);

  const {
    filters,
    setFilter,
    resetFilters,
    filteredStaff,
    activeFilterCount,
    availableRoles,
  } = useStaffFilters(allStaff);

  return {
    allStaff,
    filteredStaff,
    loading,
    initialLoad,
    error,
    fromCache,
    filters,
    setFilter,
    resetFilters,
    activeFilterCount,
    availableRoles,
  };
}
