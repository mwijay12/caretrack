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
  limit,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import { CarePlan } from "@/types";

export type CreateCarePlanInput = Omit<CarePlan, "id" | "createdAt" | "updatedAt">;

// ─── Create a new Care Plan ───────────────────────────────────────────────────

export async function createCarePlan(data: CreateCarePlanInput): Promise<string> {
  try {
    const plansRef = collection(db, COLLECTIONS.CARE_PLANS);
    const now = new Date().toISOString();
    const docRef = await addDoc(plansRef, {
      ...data,
      interventions: data.interventions || [],
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating care plan:", error);
    throw new Error("Failed to create care plan. Please try again.");
  }
}

// ─── Get care plans for a specific child ──────────────────────────────────────

export async function getCarePlansByChildId(childId: string): Promise<CarePlan[]> {
  try {
    const plansRef = collection(db, COLLECTIONS.CARE_PLANS);
    const q = query(
      plansRef,
      where("childId", "==", childId),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as CarePlan[];
  } catch (error) {
    console.error("Error fetching child care plans:", error);
    return [];
  }
}

// ─── Get all center care plans ─────────────────────────────────────────────────

export async function getAllCarePlans(limitCount = 200): Promise<CarePlan[]> {
  try {
    const plansRef = collection(db, COLLECTIONS.CARE_PLANS);
    const q = query(plansRef, orderBy("createdAt", "desc"), limit(limitCount));
    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as CarePlan[];
  } catch (error) {
    console.error("Error fetching all care plans:", error);
    return [];
  }
}

// ─── Get single care plan by ID ───────────────────────────────────────────────

export async function getCarePlanById(id: string): Promise<CarePlan | null> {
  try {
    const planRef = doc(db, COLLECTIONS.CARE_PLANS, id);
    const snap = await getDoc(planRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as CarePlan;
  } catch (error) {
    console.error("Error fetching care plan:", error);
    return null;
  }
}

// ─── Update care plan ─────────────────────────────────────────────────────────

export async function updateCarePlan(
  id: string,
  data: Partial<Omit<CarePlan, "id" | "createdAt" | "createdBy">>
): Promise<void> {
  try {
    const planRef = doc(db, COLLECTIONS.CARE_PLANS, id);
    await updateDoc(planRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating care plan:", error);
    throw new Error("Failed to update care plan.");
  }
}

// ─── Delete care plan ─────────────────────────────────────────────────────────

export async function deleteCarePlan(id: string): Promise<void> {
  try {
    const planRef = doc(db, COLLECTIONS.CARE_PLANS, id);
    await deleteDoc(planRef);
  } catch (error) {
    console.error("Error deleting care plan:", error);
    throw new Error("Failed to delete care plan.");
  }
}
