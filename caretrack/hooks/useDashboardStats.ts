"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, onSnapshot, query, limit } from "firebase/firestore";
import { parseISO, startOfDay } from "date-fns";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { Child, StaffProfile } from "@/types";
import { useAuthContext } from "@/context/AuthContext";

export interface DashboardStats {
  totalChildren: number;
  activeChildren: number;
  dischargedChildren: number;
  recentAdmissions: number;
  newAdmissionsThisWeek: number;
  newAdmissionsThisMonth: number;
  totalBoys: number;
  totalGirls: number;
  totalStaff: number;

  childrenLoading: boolean;
  staffLoading: boolean;
  loading: boolean;
  error: string | null;
  fromCache: boolean;
}

export function useDashboardStats(): DashboardStats {
  const { user, isDemo } = useAuthContext();
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [childrenLoading, setChildrenLoading] = useState(true);
  const [staffLoading, setStaffLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  // Guest preview: use static sample data, no Firestore listeners.
  useEffect(() => {
    if (!isDemo) return;
    let cancelled = false;
    import("@/lib/demo/mockData").then(({ DEMO_MOCK_CHILDREN, DEMO_MOCK_STAFF }) => {
      if (cancelled) return;
      setChildren(DEMO_MOCK_CHILDREN);
      setStaff(DEMO_MOCK_STAFF);
      setChildrenLoading(false);
      setStaffLoading(false);
      setFromCache(false);
      setError(null);
    });
    return () => {
      cancelled = true;
    };
  }, [isDemo]);

  // Real-time children listener
  useEffect(() => {
    if (isDemo) return;
    if (!user) {
      setChildrenLoading(false);
      return;
    }

    const q = query(collection(db, COLLECTIONS.CHILDREN), limit(500));

    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Child[];

        setChildren(data);
        setFromCache(snapshot.metadata.fromCache);
        setChildrenLoading(false);
      },
      (err) => {
        console.error("Dashboard stats children error:", err);
        setError("Failed to load real-time statistics.");
        setChildrenLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, isDemo]);

  // Real-time staff listener
  useEffect(() => {
    if (isDemo) return;
    if (!user) {
      setStaffLoading(false);
      return;
    }

    const q = query(collection(db, COLLECTIONS.STAFF), limit(200));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as StaffProfile[];

        setStaff(data);
        setStaffLoading(false);
      },
      (err) => {
        console.error("Dashboard stats staff error:", err);
        setError("Failed to load real-time statistics.");
        setStaffLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, isDemo]);

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeChildren = children.filter(
      (c) => !c.status || c.status === "active"
    );
    const dischargedChildren = children.filter(
      (c) => c.status === "discharged"
    );

    const newThisWeek = children.filter((c) => {
      if (!c.admissionDate) return false;
      try {
        const date = parseISO(c.admissionDate);
        return date >= sevenDaysAgo;
      } catch {
        return false;
      }
    });

    const newThisMonth = children.filter((c) => {
      if (!c.admissionDate) return false;
      try {
        const date = parseISO(c.admissionDate);
        return date >= thirtyDaysAgo;
      } catch {
        return false;
      }
    });

    const boys = children.filter(
      (c) =>
        c.gender?.toLowerCase() === "male" || c.gender?.toLowerCase() === "boy"
    );
    const girls = children.filter(
      (c) =>
        c.gender?.toLowerCase() === "female" || c.gender?.toLowerCase() === "girl"
    );

    return {
      totalChildren: children.length,
      activeChildren: activeChildren.length,
      dischargedChildren: dischargedChildren.length,
      recentAdmissions: newThisMonth.length,
      newAdmissionsThisWeek: newThisWeek.length,
      newAdmissionsThisMonth: newThisMonth.length,
      totalBoys: boys.length,
      totalGirls: girls.length,
      totalStaff: staff.length,
    };
  }, [children, staff]);

  return {
    ...stats,
    childrenLoading,
    staffLoading,
    loading: childrenLoading || staffLoading,
    error,
    fromCache,
  };
}
