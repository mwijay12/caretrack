import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS } from "@/constants";
import {
  SocialVisitorLog,
  SocialAffairProfile,
  InfantDevelopmentProfile,
  ECDMilestone,
  ECDAgeGroup,
} from "@/types";

// ─── Default Infant & Toddler Milestones Template ─────────────────────────────

export const DEFAULT_INFANT_MILESTONES: Omit<ECDMilestone, "id">[] = [
  // 0-12 Months
  {
    category: "motor_physical",
    title: "Holds head steady without support",
    swahiliTitle: "Anainua na kushikilia kichwa bila kuegemea",
    expectedAgeMonths: 4,
    status: "achieved",
    notes: "Strong neck muscle development observed.",
  },
  {
    category: "feeding_hygiene",
    title: "Weaning & Soft Food Transition",
    swahiliTitle: "Kuanza vyakula laini (uji, ndizi, viazi vilivyopondwa)",
    expectedAgeMonths: 6,
    status: "in_progress",
    notes: "Eating enriched porridge and mashed banana twice daily.",
  },
  {
    category: "motor_physical",
    title: "Sitting independently and crawling",
    swahiliTitle: "Anakaa peke yake na kutambaa",
    expectedAgeMonths: 8,
    status: "in_progress",
    notes: "Crawls actively towards colorful toys.",
  },
  {
    category: "speech_communication",
    title: "Babbles and responds to own name",
    swahiliTitle: "Anatoa sauti za 'ba-ba/ma-ma' na kuitikia jina lake",
    expectedAgeMonths: 9,
    status: "in_progress",
    notes: "Smiles and looks up when caregivers call name.",
  },
  // 1-3 Years
  {
    category: "motor_physical",
    title: "Walking independently & climbing small steps",
    swahiliTitle: "Anatembea vizuri bila kushikiliwa",
    expectedAgeMonths: 14,
    status: "not_started",
  },
  {
    category: "speech_communication",
    title: "Speaks 10+ recognizable words in Swahili/English",
    swahiliTitle: "Anasema maneno zaidi ya 10 yanayoeleweka",
    expectedAgeMonths: 18,
    status: "not_started",
  },
  {
    category: "feeding_hygiene",
    title: "Daytime Potty Training",
    swahiliTitle: "Kujifunza kutumia choo/potty mchana",
    expectedAgeMonths: 24,
    status: "not_started",
  },
  {
    category: "cognitive_learning",
    title: "Identifies basic animal sounds and colors",
    swahiliTitle: "Anatambua milio ya wanyama na rangi za msingi",
    expectedAgeMonths: 30,
    status: "not_started",
  },
];

// ─── Social Visitors Log CRUD ──────────────────────────────────────────────────

export async function createVisitorLog(
  input: Omit<SocialVisitorLog, "id" | "createdAt">
): Promise<string> {
  try {
    const ref = collection(db, COLLECTIONS.SOCIAL_VISITORS);
    const now = new Date().toISOString();
    const docRef = await addDoc(ref, {
      ...input,
      createdAt: now,
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating visitor log:", error);
    throw new Error("Failed to log visitor.");
  }
}

export async function getVisitorLogs(childId?: string): Promise<SocialVisitorLog[]> {
  try {
    const ref = collection(db, COLLECTIONS.SOCIAL_VISITORS);
    let q = query(ref, orderBy("visitDate", "desc"), limit(200));

    if (childId) {
      q = query(
        ref,
        where("childId", "==", childId),
        orderBy("visitDate", "desc"),
        limit(100)
      );
    }

    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as SocialVisitorLog[];
  } catch (error) {
    console.error("Error fetching visitor logs:", error);
    return [];
  }
}

export async function deleteVisitorLog(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.SOCIAL_VISITORS, id);
    await deleteDoc(ref);
  } catch (error) {
    console.error("Error deleting visitor log:", error);
    throw new Error("Failed to delete visitor log.");
  }
}

// ─── Social Affairs & Privacy / Media Consent Profile ─────────────────────────

export async function getSocialAffairProfile(
  childId: string
): Promise<SocialAffairProfile | null> {
  try {
    const ref = doc(db, COLLECTIONS.SOCIAL_AFFAIRS, childId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as SocialAffairProfile;
  } catch (error) {
    console.error("Error fetching social affair profile:", error);
    return null;
  }
}

export async function updateSocialAffairProfile(
  childId: string,
  data: Partial<SocialAffairProfile>
): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.SOCIAL_AFFAIRS, childId);
    await setDoc(
      ref,
      {
        childId,
        ...data,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating social affair profile:", error);
    throw new Error("Failed to update social affair profile.");
  }
}

// ─── Early Childhood & Infant Development Profile ─────────────────────────────

export async function getInfantProfile(
  childId: string
): Promise<InfantDevelopmentProfile | null> {
  try {
    const ref = doc(db, COLLECTIONS.INFANT_DEVELOPMENT, childId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as InfantDevelopmentProfile;
  } catch (error) {
    console.error("Error fetching infant development profile:", error);
    return null;
  }
}

export async function updateInfantProfile(
  childId: string,
  data: Partial<InfantDevelopmentProfile>
): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.INFANT_DEVELOPMENT, childId);
    const cleanData = Object.fromEntries(
      Object.entries(data).filter(([_, v]) => v !== undefined)
    );
    await setDoc(
      ref,
      {
        childId,
        ...cleanData,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating infant development profile:", error);
    throw new Error("Failed to update infant development profile.");
  }
}
