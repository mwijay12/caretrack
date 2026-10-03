import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { Child, LegalDocument } from "@/types";

// ─── Calculate Age ─────────────────────────────────────────────────────────────

export function calculateAge(dob: string): number {
  if (!dob) return 0;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

// ─── Demo Record Name Formatter (PDPC Privacy Protection) ─────────────────────

export function formatDemoChildName(name: string): string {
  if (!name) return "Demo Child";
  const clean = name.replace(/^\[Demo\]\s*/i, "").trim();
  const parts = clean.split(/\s+/);
  let anonymized = clean;
  if (parts.length > 2 && parts[0].toLowerCase() === "baby") {
    anonymized = `${parts[0]} ${parts[1]} ${parts[2].charAt(0)}.`;
  } else if (parts.length >= 2) {
    anonymized = `${parts[0]} ${parts[1].charAt(0)}.`;
  }
  return `[Demo] ${anonymized}`;
}

// ─── Get single child by ID ───────────────────────────────────────────────────

export async function getChildById(id: string): Promise<Child | null> {
  try {
    const childRef = doc(db, COLLECTIONS.CHILDREN, id);
    const snap = await getDoc(childRef);

    if (!snap.exists()) return null;

    const raw = snap.data();
    const safeName = formatDemoChildName(raw.name || "");
    const safeFullName = raw.fullName ? formatDemoChildName(raw.fullName) : safeName;

    return {
      id: snap.id,
      ...raw,
      name: safeName,
      fullName: safeFullName,
    } as Child;
  } catch (error) {
    console.error("Error fetching child profile:", error);
    throw new Error("Failed to fetch child profile.");
  }
}

import { limit } from "firebase/firestore";

// ─── Get all children ─────────────────────────────────────────────────────────

export async function getChildren(statusFilter?: "active" | "discharged"): Promise<Child[]> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    let q = query(childrenRef, orderBy("createdAt", "desc"), limit(500));

    if (statusFilter) {
      q = query(childrenRef, where("status", "==", statusFilter), orderBy("createdAt", "desc"), limit(500));
    }

    const snap = await getDocs(q);
    return snap.docs.map((doc) => {
      const raw = doc.data();
      const safeName = formatDemoChildName(raw.name || "");
      const safeFullName = raw.fullName ? formatDemoChildName(raw.fullName) : safeName;
      return {
        id: doc.id,
        ...raw,
        name: safeName,
        fullName: safeFullName,
      };
    }) as Child[];
  } catch (error) {
    console.error("Error fetching children list:", error);
    return [];
  }
}

import {
  logChildCreate,
  logChildUpdate,
  logChildDelete,
  logChildDischarge,
  logChildReadmit,
} from "@/lib/audit/logger";
import { generateDiff } from "@/lib/audit/diffGenerator";

// ─── Create child record ──────────────────────────────────────────────────────

export async function createChild(
  data: Omit<Child, "id">,
  actor?: { id: string; name: string; role: string }
): Promise<string> {
  try {
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const docRef = await addDoc(childrenRef, data);
    
    logChildCreate(
      actor || { id: data.createdBy || "unknown", name: "User", role: "manager" },
      { id: docRef.id, name: data.fullName || data.name || "Child" }
    );

    return docRef.id;
  } catch (error) {
    console.error("Error creating child profile:", error);
    throw new Error("Failed to create child profile.");
  }
}

// ─── Update child record ──────────────────────────────────────────────────────

export async function updateChild(
  id: string,
  data: Partial<Child>,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const childRef = doc(db, COLLECTIONS.CHILDREN, id);
    const oldSnap = await getDoc(childRef);
    const oldData = oldSnap.exists() ? (oldSnap.data() as Record<string, unknown>) : {};

    await updateDoc(childRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });

    const diff = generateDiff(oldData, data as Record<string, unknown>);
    logChildUpdate(
      actor || { id: "unknown", name: "User", role: "manager" },
      { id, name: (oldData.fullName || oldData.name || data.fullName || data.name || id) as string },
      diff
    );
  } catch (error) {
    console.error("Error updating child profile:", error);
    throw new Error("Failed to update child profile.");
  }
}

// ─── Delete child record ──────────────────────────────────────────────────────

export async function deleteChild(
  id: string,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const childRef = doc(db, COLLECTIONS.CHILDREN, id);
    const snap = await getDoc(childRef);
    const name = snap.exists() ? (snap.data().fullName || snap.data().name || id) : id;

    await deleteDoc(childRef);

    logChildDelete(
      actor || { id: "unknown", name: "User", role: "manager" },
      { id, name }
    );
  } catch (error) {
    console.error("Error deleting child profile:", error);
    throw new Error("Failed to delete child profile.");
  }
}

// ─── Add a legal document to a child's record ──────────────────────────────────

export async function addLegalDocument(
  childId: string,
  document: LegalDocument
): Promise<void> {
  try {
    const childRef = doc(db, COLLECTIONS.CHILDREN, childId);
    await updateDoc(childRef, {
      legalDocuments: arrayUnion(document),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error adding legal document:", error);
    throw new Error("Failed to save document. Please try again.");
  }
}

// ─── Remove a legal document from a child's record ────────────────────────────

export async function removeLegalDocument(
  childId: string,
  document: LegalDocument
): Promise<void> {
  try {
    const childRef = doc(db, COLLECTIONS.CHILDREN, childId);
    await updateDoc(childRef, {
      legalDocuments: arrayRemove(document),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error removing legal document:", error);
    throw new Error("Failed to remove document. Please try again.");
  }
}

// ─── Update child status (active / discharged) ────────────────────────────────

export async function updateChildStatus(
  childId: string,
  status: "active" | "discharged",
  dischargeData?: {
    dischargeDate: string;
    dischargeReason: string;
    dischargeDestination: string;
  },
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const childDoc = doc(db, COLLECTIONS.CHILDREN, childId);
    const snap = await getDoc(childDoc);
    const childName = snap.exists() ? (snap.data().fullName || snap.data().name || childId) : childId;

    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date().toISOString(),
    };

    if (status === "discharged" && dischargeData) {
      updateData.dischargeDate = dischargeData.dischargeDate;
      updateData.dischargeReason = dischargeData.dischargeReason;
      updateData.dischargeDestination = dischargeData.dischargeDestination;
    }

    if (status === "active") {
      updateData.dischargeDate = null;
      updateData.dischargeReason = null;
      updateData.dischargeDestination = null;
    }

    await updateDoc(childDoc, updateData);

    const userActor = actor || { id: "unknown", name: "User", role: "manager" };
    if (status === "discharged") {
      logChildDischarge(userActor, { id: childId, name: childName }, dischargeData?.dischargeReason || "");
    } else {
      logChildReadmit(userActor, { id: childId, name: childName });
    }
  } catch (error) {
    console.error("Error updating child status:", error);
    throw new Error("Failed to update child status.");
  }
}

// Alias for convenience
export const getAllChildren = getChildren;

