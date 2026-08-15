import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { HomeVisitAssessment, Child } from "@/types";

const OFFLINE_CHILDREN_CACHE_KEY = "caretrack_offline_children_roster";
const OFFLINE_VISITS_CACHE_KEY = "caretrack_offline_visits_cache";

/**
 * Cache children roster into localStorage for instant offline field worker access.
 */
export function cacheChildrenForOffline(children: Child[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(OFFLINE_CHILDREN_CACHE_KEY, JSON.stringify(children));
  } catch (err) {
    console.error("Failed to cache children for offline:", err);
  }
}

/**
 * Retrieve cached children roster when offline.
 */
export function getCachedChildrenForOffline(): Child[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OFFLINE_CHILDREN_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Cache local home visits to supplement offline views
 */
export function cacheHomeVisitLocally(visit: HomeVisitAssessment): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getCachedHomeVisitsLocally();
    const filtered = existing.filter((v) => v.id !== visit.id);
    localStorage.setItem(OFFLINE_VISITS_CACHE_KEY, JSON.stringify([visit, ...filtered]));
  } catch (err) {
    console.error("Failed to cache visit locally:", err);
  }
}

export function getCachedHomeVisitsLocally(): HomeVisitAssessment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OFFLINE_VISITS_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Fetch all home visit records from Firestore, fallback to local cache when offline.
 */
export async function getHomeVisits(childId?: string): Promise<HomeVisitAssessment[]> {
  try {
    const visitsRef = collection(db, COLLECTIONS.HOME_VISITS);
    let q = query(visitsRef, orderBy("visitDate", "desc"));
    if (childId) {
      q = query(visitsRef, where("childId", "==", childId), orderBy("visitDate", "desc"));
    }
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as HomeVisitAssessment[];

    // Update local cache
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(OFFLINE_VISITS_CACHE_KEY, JSON.stringify(list));
      } catch (e) {
        // ignore quota errors
      }
    }

    return list;
  } catch (err) {
    console.warn("Falling back to cached home visits:", err);
    const cached = getCachedHomeVisitsLocally();
    return childId ? cached.filter((v) => v.childId === childId) : cached;
  }
}

/**
 * Create a new home visit record
 */
export async function createHomeVisit(
  visit: Omit<HomeVisitAssessment, "id" | "createdAt">
): Promise<string> {
  const now = new Date().toISOString();
  const visitsRef = collection(db, COLLECTIONS.HOME_VISITS);
  const docRef = await addDoc(visitsRef, {
    ...visit,
    createdAt: now,
  });

  cacheHomeVisitLocally({
    id: docRef.id,
    ...visit,
    createdAt: now,
  });

  return docRef.id;
}

/**
 * Delete a home visit record
 */
export async function deleteHomeVisit(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.HOME_VISITS, id));
  if (typeof window !== "undefined") {
    const existing = getCachedHomeVisitsLocally();
    localStorage.setItem(
      OFFLINE_VISITS_CACHE_KEY,
      JSON.stringify(existing.filter((v) => v.id !== id))
    );
  }
}
