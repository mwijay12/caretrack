import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "./config";
import { StaffProfile } from "@/types";
import { COLLECTIONS } from "@/constants";
import { StaffType } from "@/types";

// ─── Create a new staff record ─────────────────────────────────────────────────

export interface CreateStaffData {
  name: string;
  position: string;
  email?: string;
  phone: string;
  photoURL?: string;
  isActive: boolean;
  notes?: string;
  staffType?: StaffType;
  contractId?: string;
  dutyStation?: string;
  stationId?: string;
  contractStartDate?: string;
  contractEndDate?: string;
  department?: string;
  supervisor?: string;
  termsOrAllowance?: string;
  createdBy: string;
}

import {
  logStaffCreate,
  logStaffUpdate,
  logStaffDelete,
} from "@/lib/audit/logger";
import { generateDiff } from "@/lib/audit/diffGenerator";

export async function createStaff(
  data: CreateStaffData,
  actor?: { id: string; name: string; role: string }
): Promise<string> {
  try {
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const now = new Date().toISOString();

    const docRef = await addDoc(staffRef, {
      ...data,
      email: data.email || "",
      staffType: data.staffType || "permanent",
      contractId: data.contractId || "",
      dutyStation: data.dutyStation || "Main Center - Block A",
      department: data.department || "General Administration",
      photoURL: data.photoURL || "",
      notes: data.notes || "",
      createdAt: now,
      updatedAt: now,
    });

    logStaffCreate(
      actor || { id: data.createdBy, name: "Manager", role: "manager" },
      { id: docRef.id, name: data.name }
    );

    return docRef.id;
  } catch (error) {
    console.error("Error creating staff:", error);
    throw new Error("Failed to save staff profile. Please try again.");
  }
}

import { limit } from "firebase/firestore";

// ─── Get all staff members ─────────────────────────────────────────────────────

export async function getAllStaff(): Promise<StaffProfile[]> {
  try {
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const q = query(staffRef, orderBy("createdAt", "desc"), limit(200));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as StaffProfile[];
  } catch (error) {
    console.error("Error fetching staff:", error);
    throw new Error("Failed to load staff. Please try again.");
  }
}

// ─── Get a single staff member by ID ──────────────────────────────────────────

export async function getStaffById(id: string): Promise<StaffProfile | null> {
  try {
    const staffRef = doc(db, COLLECTIONS.STAFF, id);
    const snapshot = await getDoc(staffRef);

    if (!snapshot.exists()) return null;

    return { id: snapshot.id, ...snapshot.data() } as StaffProfile;
  } catch (error) {
    console.error("Error fetching staff member:", error);
    return null;
  }
}

// ─── Update a staff record ─────────────────────────────────────────────────────

export async function updateStaff(
  id: string,
  data: Partial<Omit<StaffProfile, "id" | "createdAt" | "createdBy">>,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const staffRef = doc(db, COLLECTIONS.STAFF, id);
    const oldSnap = await getDoc(staffRef);
    const oldData = oldSnap.exists() ? (oldSnap.data() as Record<string, unknown>) : {};

    await updateDoc(staffRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });

    const diff = generateDiff(oldData, data as Record<string, unknown>);
    logStaffUpdate(
      actor || { id: "unknown", name: "Manager", role: "manager" },
      { id, name: (oldData.name || data.name || id) as string },
      diff
    );
  } catch (error) {
    console.error("Error updating staff:", error);
    throw new Error("Failed to update staff profile. Please try again.");
  }
}

// ─── Delete a staff record ─────────────────────────────────────────────────────

export async function deleteStaff(
  id: string,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const staffRef = doc(db, COLLECTIONS.STAFF, id);
    const snap = await getDoc(staffRef);
    const name = snap.exists() ? (snap.data().name || id) : id;

    await deleteDoc(staffRef);

    logStaffDelete(
      actor || { id: "unknown", name: "Manager", role: "manager" },
      { id, name }
    );
  } catch (error) {
    console.error("Error deleting staff:", error);
    throw new Error("Failed to delete staff profile. Please try again.");
  }
}

// ─── Get active staff only ─────────────────────────────────────────────────────

export async function getActiveStaff(): Promise<StaffProfile[]> {
  try {
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const q = query(
      staffRef,
      where("isActive", "==", true),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as StaffProfile[];
  } catch (error) {
    console.error("Error fetching active staff:", error);
    return [];
  }
}

// ─── Get all unique positions for filter dropdown ──────────────────────────────

export function extractUniquePositions(staff: StaffProfile[]): string[] {
  const positions = staff.map((s) => s.position).filter(Boolean);
  return Array.from(new Set(positions)).sort();
}
