import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { DashboardStats, Child } from "@/types";

// ─── Get dashboard statistics ───────────────────────────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const staffRef = collection(db, COLLECTIONS.STAFF);

    // 30 days ago timestamp
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString();

    // Run all queries in parallel
    const [
      allChildrenSnap,
      activeChildrenSnap,
      recentChildrenSnap,
      allStaffSnap,
    ] = await Promise.all([
      getDocs(childrenRef),
      getDocs(query(childrenRef, where("status", "==", "active"))),
      getDocs(
        query(
          childrenRef,
          where("admissionDate", ">=", thirtyDaysAgoStr),
          orderBy("admissionDate", "desc")
        )
      ),
      getDocs(query(staffRef, where("isActive", "==", true))),
    ]);

    return {
      totalChildren: allChildrenSnap.size,
      activeChildren: activeChildrenSnap.size,
      recentAdmissions: recentChildrenSnap.size,
      totalStaff: allStaffSnap.size,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalChildren: 0,
      activeChildren: 0,
      recentAdmissions: 0,
      totalStaff: 0,
    };
  }
}

// ─── Get recent admissions (last 5 children) ───────────────────────────────

export async function getRecentAdmissions(): Promise<Child[]> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const q = query(
      childrenRef,
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Child[];
  } catch (error) {
    console.error("Error fetching recent admissions:", error);
    return [];
  }
}
