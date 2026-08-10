import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { EducationProfile, EducationTermResult } from "@/types";
import { logAction } from "@/lib/audit/logger";

// ─── Get Child Education Profile ─────────────────────────────────────────────

export async function getEducationProfile(
  childId: string
): Promise<EducationProfile | null> {
  try {
    const docRef = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_EDUCATION,
      "profile"
    );
    const snap = await getDoc(docRef);

    if (!snap.exists()) return null;
    return snap.data() as EducationProfile;
  } catch (error) {
    console.error("Error fetching education profile:", error);
    return null;
  }
}

// ─── Update Child Education Profile ──────────────────────────────────────────

export async function updateEducationProfile(
  childId: string,
  profileData: Partial<EducationProfile>,
  actor?: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const docRef = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_EDUCATION,
      "profile"
    );

    const now = new Date().toISOString();
    const updatedProfile: EducationProfile = {
      schoolName: profileData.schoolName || "Not Specified",
      currentGrade: profileData.currentGrade || "Primary 1",
      academicYear: profileData.academicYear || new Date().getFullYear().toString(),
      status: profileData.status || "enrolled",
      teacherContact: profileData.teacherContact || "",
      notes: profileData.notes || "",
      updatedAt: now,
      updatedBy: actor?.id || "system",
    };

    await setDoc(docRef, updatedProfile, { merge: true });

    if (actor) {
      logAction({
        action: "education.update",
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        targetId: childId,
        targetType: "child",
        description: `Updated education profile for child`,
      });
    }
  } catch (error) {
    console.error("Error updating education profile:", error);
    throw new Error("Failed to update education profile.");
  }
}

// ─── Get Term Results ────────────────────────────────────────────────────────

export async function getTermResults(
  childId: string
): Promise<EducationTermResult[]> {
  try {
    const termsRef = collection(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_EDUCATION,
      "terms",
      "items"
    );
    const q = query(termsRef, orderBy("year", "asc"), limit(50));
    const snap = await getDocs(q);

    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as EducationTermResult[];
  } catch (error) {
    console.error("Error fetching term results:", error);
    return [];
  }
}

// ─── Add Term Result ─────────────────────────────────────────────────────────

export async function addTermResult(
  childId: string,
  termData: Omit<EducationTermResult, "id" | "createdAt" | "createdBy">,
  actor: { id: string; name: string; role: string }
): Promise<string> {
  try {
    const termsRef = collection(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_EDUCATION,
      "terms",
      "items"
    );

    const now = new Date().toISOString();
    const math = Math.min(100, Math.max(0, termData.mathScore || 0));
    const english = Math.min(100, Math.max(0, termData.englishScore || 0));
    const science = Math.min(100, Math.max(0, termData.scienceScore || 0));
    const social = Math.min(100, Math.max(0, termData.socialStudiesScore || 0));

    const overall = Math.round((math + english + science + social) / 4);

    let grade = "F";
    if (overall >= 80) grade = "A";
    else if (overall >= 70) grade = "B";
    else if (overall >= 60) grade = "C";
    else if (overall >= 50) grade = "D";

    const docRef = await addDoc(termsRef, {
      term: termData.term,
      year: termData.year,
      mathScore: math,
      englishScore: english,
      scienceScore: science,
      socialStudiesScore: social,
      overallScore: overall,
      overallGrade: grade,
      teacherComments: termData.teacherComments || "",
      createdAt: now,
      createdBy: actor.id,
    });

    logAction({
      action: "education.add_term",
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      targetId: childId,
      targetType: "child",
      description: `Added term result (${termData.term} ${termData.year}) for child`,
    });

    return docRef.id;
  } catch (error) {
    console.error("Error adding term result:", error);
    throw new Error("Failed to add term result.");
  }
}

// ─── Delete Term Result ──────────────────────────────────────────────────────

export async function deleteTermResult(
  childId: string,
  termId: string,
  actor: { id: string; name: string; role: string }
): Promise<void> {
  try {
    const docRef = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_EDUCATION,
      "terms",
      "items",
      termId
    );

    await deleteDoc(docRef);

    logAction({
      action: "education.delete_term",
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      targetId: childId,
      targetType: "child",
      description: `Deleted term result record for child`,
    });
  } catch (error) {
    console.error("Error deleting term result:", error);
    throw new Error("Failed to delete term result.");
  }
}
