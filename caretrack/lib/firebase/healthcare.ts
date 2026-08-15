import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { MedicalRecord, HealthProfile } from "@/types";

// ─── Get child health profile ──────────────────────────────────────────────────

export async function getChildHealthProfile(childId: string): Promise<HealthProfile | null> {
  try {
    const profileRef = doc(db, COLLECTIONS.HEALTH_PROFILES, childId);
    const snap = await getDoc(profileRef);
    if (!snap.exists()) return null;
    return snap.data() as HealthProfile;
  } catch (error) {
    console.error("Error fetching health profile:", error);
    return null;
  }
}

// ─── Upsert child health profile ──────────────────────────────────────────────

export async function updateChildHealthProfile(
  childId: string,
  profile: Partial<HealthProfile>
): Promise<void> {
  try {
    const profileRef = doc(db, COLLECTIONS.HEALTH_PROFILES, childId);
    await setDoc(
      profileRef,
      {
        ...profile,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating child health profile:", error);
    throw new Error("Failed to save health profile.");
  }
}

// ─── Get medical records for a child ──────────────────────────────────────────

export async function getMedicalRecords(childId?: string, limitCount = 100): Promise<MedicalRecord[]> {
  try {
    const recordsRef = collection(db, COLLECTIONS.HEALTH_RECORDS);
    let q = query(recordsRef, orderBy("visitDate", "desc"), limit(limitCount));

    if (childId) {
      q = query(
        recordsRef,
        where("childId", "==", childId),
        orderBy("visitDate", "desc"),
        limit(limitCount)
      );
    }

    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as MedicalRecord[];
  } catch (error) {
    console.error("Error fetching medical records:", error);
    return [];
  }
}

// ─── Create a new medical record / clinic visit ────────────────────────────────

export async function createMedicalRecord(
  data: Omit<MedicalRecord, "id" | "createdAt">
): Promise<string> {
  try {
    const recordsRef = collection(db, COLLECTIONS.HEALTH_RECORDS);
    const now = new Date().toISOString();

    const docRef = await addDoc(recordsRef, {
      ...data,
      prescriptions: data.prescriptions || [],
      createdAt: now,
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating medical record:", error);
    throw new Error("Failed to log medical visit.");
  }
}

// ─── Update medical record ─────────────────────────────────────────────────────

export async function updateMedicalRecord(
  id: string,
  data: Partial<Omit<MedicalRecord, "id" | "createdAt" | "createdBy">>
): Promise<void> {
  try {
    const recordRef = doc(db, COLLECTIONS.HEALTH_RECORDS, id);
    await updateDoc(recordRef, {
      ...data,
    });
  } catch (error) {
    console.error("Error updating medical record:", error);
    throw new Error("Failed to update medical record.");
  }
}

// ─── Delete medical record ─────────────────────────────────────────────────────

export async function deleteMedicalRecord(id: string): Promise<void> {
  try {
    const recordRef = doc(db, COLLECTIONS.HEALTH_RECORDS, id);
    await deleteDoc(recordRef);
  } catch (error) {
    console.error("Error deleting medical record:", error);
    throw new Error("Failed to delete medical record.");
  }
}
