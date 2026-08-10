import { adminDb } from "@/lib/firebase-admin/config";
import { COLLECTIONS } from "@/constants";
import { AILogEntry } from "./types";

export async function logAIRequest(
  entry: Omit<AILogEntry, "timestamp">
): Promise<void> {
  try {
    const aiLogsCollection = COLLECTIONS.AI_LOGS || "aiLogs";
    await adminDb.collection(aiLogsCollection).add({
      ...entry,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // Non-blocking — logging failure should not break AI functionality
    console.warn("[AI Logger] Failed to log request to Firestore:", error);
  }
}
