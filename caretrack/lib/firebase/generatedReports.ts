import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "./config";
import { GeneratedReport } from "@/types";
import { COLLECTIONS } from "@/constants";

// ─── Create a new generated report (draft) ────────────────────────────────────

export interface CreateGeneratedReportData {
  templateId: string;
  templateName: string;
  generatedBy: string;
  generatedByName: string;
  selectedChildId?: string;
  selectedChildName?: string;
  reportData: Record<string, string>;
  centerName?: string;
}

import { logReportCreate } from "@/lib/audit/logger";

export async function createGeneratedReport(
  data: CreateGeneratedReportData
): Promise<string> {
  try {
    const reportsRef = collection(db, COLLECTIONS.GENERATED_REPORTS);
    const now = new Date().toISOString();

    const docRef = await addDoc(reportsRef, {
      ...data,
      status: "draft",
      generatedAt: now,
      fileURL: "",
      storagePath: "",
      selectedChildId: data.selectedChildId || "",
      selectedChildName: data.selectedChildName || "",
      centerName: data.centerName || "",
    });

    logReportCreate(
      { id: data.generatedBy, name: data.generatedByName || "User", role: "user" },
      { id: docRef.id, name: data.templateName || "Report" }
    );

    return docRef.id;
  } catch (error) {
    console.error("Error creating generated report:", error);
    throw new Error("Failed to save report draft. Please try again.");
  }
}

// ─── Update an existing generated report ──────────────────────────────────────

export async function updateGeneratedReport(
  id: string,
  data: Partial<GeneratedReport>
): Promise<void> {
  try {
    const reportRef = doc(db, COLLECTIONS.GENERATED_REPORTS, id);
    await updateDoc(reportRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error updating generated report:", error);
    throw new Error("Failed to update report. Please try again.");
  }
}

// ─── Get all generated reports ────────────────────────────────────────────────

export async function getAllGeneratedReports(): Promise<GeneratedReport[]> {
  try {
    const reportsRef = collection(db, COLLECTIONS.GENERATED_REPORTS);
    const q = query(reportsRef, orderBy("generatedAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as GeneratedReport[];
  } catch (error) {
    console.error("Error fetching generated reports:", error);
    throw new Error("Failed to load reports. Please try again.");
  }
}

// ─── Get generated reports by template ID ─────────────────────────────────────

export async function getReportsByTemplate(
  templateId: string
): Promise<GeneratedReport[]> {
  try {
    const reportsRef = collection(db, COLLECTIONS.GENERATED_REPORTS);
    const q = query(
      reportsRef,
      where("templateId", "==", templateId),
      orderBy("generatedAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as GeneratedReport[];
  } catch (error) {
    console.error("Error fetching reports by template:", error);
    throw new Error("Failed to load reports.");
  }
}

// ─── Get a single generated report ────────────────────────────────────────────

export async function getGeneratedReportById(
  id: string
): Promise<GeneratedReport | null> {
  try {
    const reportRef = doc(db, COLLECTIONS.GENERATED_REPORTS, id);
    const snapshot = await getDoc(reportRef);

    if (!snapshot.exists()) return null;

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as GeneratedReport;
  } catch (error) {
    console.error("Error fetching generated report:", error);
    return null;
  }
}

// ─── Delete a generated report ────────────────────────────────────────────────

export async function deleteGeneratedReport(id: string): Promise<void> {
  try {
    const reportRef = doc(db, COLLECTIONS.GENERATED_REPORTS, id);
    await deleteDoc(reportRef);
  } catch (error) {
    console.error("Error deleting generated report:", error);
    throw new Error("Failed to delete report.");
  }
}

// ─── Mark report as complete after export ─────────────────────────────────────

export interface ReportExportResult {
  fileURL: string;
  storagePath: string;
}

export async function markReportComplete(
  id: string,
  exportResult: ReportExportResult
): Promise<void> {
  try {
    const reportRef = doc(db, COLLECTIONS.GENERATED_REPORTS, id);
    await updateDoc(reportRef, {
      status: "complete",
      fileURL: exportResult.fileURL,
      storagePath: exportResult.storagePath,
      exportedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error marking report complete:", error);
    throw new Error("Failed to update report status. Please try again.");
  }
}
