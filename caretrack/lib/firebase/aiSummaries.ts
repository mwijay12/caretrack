import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS, AI_SUMMARY_CONFIG } from "@/constants";

export interface AISummaryTokens {
  input: number;
  output: number;
  total: number;
}

export interface AISummary {
  id: string;
  content: string;
  rawContent: string;
  wasEdited: boolean;
  provider: string;
  model: string;
  tokens: AISummaryTokens;
  latencyMs: number;
  generatedAt: string;
  savedAt: string;
  generatedBy: string;
  generatedByName: string;
  childName: string;
  contextSummary: string;
}

export type NewAISummary = Omit<AISummary, "id">;

function summariesRef(childId: string) {
  return collection(
    db,
    COLLECTIONS.CHILDREN,
    childId,
    COLLECTIONS.CHILD_AI_SUMMARIES || "aiSummaries"
  );
}

export async function getAISummaries(childId: string): Promise<AISummary[]> {
  try {
    const q = query(
      summariesRef(childId),
      orderBy("savedAt", "desc"),
      limit(AI_SUMMARY_CONFIG.MAX_HISTORY)
    );

    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as AISummary[];
  } catch (error) {
    console.error("Error fetching AI summaries:", error);
    throw new Error("Failed to load AI summaries.");
  }
}

export async function saveAISummary(
  childId: string,
  summary: NewAISummary
): Promise<string> {
  try {
    const docRef = await addDoc(summariesRef(childId), summary);
    return docRef.id;
  } catch (error) {
    console.error("Error saving AI summary:", error);
    throw new Error("Failed to save AI summary.");
  }
}

export async function deleteAISummary(
  childId: string,
  summaryId: string
): Promise<void> {
  try {
    const docRef = doc(
      db,
      COLLECTIONS.CHILDREN,
      childId,
      COLLECTIONS.CHILD_AI_SUMMARIES || "aiSummaries",
      summaryId
    );
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting AI summary:", error);
    throw new Error("Failed to delete AI summary.");
  }
}

export function buildContextSummary(
  timelineCount: number,
  hasEducation: boolean,
  hasTermResults: boolean
): string {
  const parts: string[] = [];
  parts.push(`${timelineCount} timeline event${timelineCount === 1 ? "" : "s"}`);

  if (hasEducation) {
    parts.push("enrollment data");
  }

  if (hasTermResults) {
    parts.push("term results");
  }

  return `Based on: ${parts.join(", ")}`;
}
