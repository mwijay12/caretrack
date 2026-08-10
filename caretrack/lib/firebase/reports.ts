import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./config";
import { ReportTemplate } from "@/types";
import { COLLECTIONS } from "@/constants";

// ─── Get all report templates ──────────────────────────────────────────────────

export async function getAllTemplates(): Promise<ReportTemplate[]> {
  try {
    const templatesRef = collection(db, COLLECTIONS.TEMPLATES);
    const q = query(templatesRef, orderBy("uploadedAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as ReportTemplate[];
  } catch (error) {
    console.error("Error fetching report templates:", error);
    return [];
  }
}

// ─── Get single template by ID ─────────────────────────────────────────────────

export async function getTemplateById(
  id: string
): Promise<ReportTemplate | null> {
  try {
    const templateRef = doc(db, COLLECTIONS.TEMPLATES, id);
    const snapshot = await getDoc(templateRef);

    if (!snapshot.exists()) return null;

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as ReportTemplate;
  } catch (error) {
    console.error("Error fetching template:", error);
    return null;
  }
}

// ─── Create report template record ──────────────────────────────────────────────

export interface CreateTemplateData {
  name: string;
  fileURL: string;
  fileType: "docx" | "pdf";
  uploadedBy: string;
}

export async function createTemplate(
  data: CreateTemplateData
): Promise<string> {
  try {
    const templatesRef = collection(db, COLLECTIONS.TEMPLATES);
    const now = new Date().toISOString();

    const docRef = await addDoc(templatesRef, {
      ...data,
      uploadedAt: now,
    });

    return docRef.id;
  } catch (error) {
    console.error("Error creating template:", error);
    throw new Error("Failed to save report template.");
  }
}

// ─── Delete report template ────────────────────────────────────────────────────

export async function deleteTemplate(id: string): Promise<void> {
  try {
    const templateRef = doc(db, COLLECTIONS.TEMPLATES, id);
    await deleteDoc(templateRef);
  } catch (error) {
    console.error("Error deleting template:", error);
    throw new Error("Failed to delete template.");
  }
}
