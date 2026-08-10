import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { storage } from "@/lib/firebase/config";
import { STORAGE_PATHS } from "@/constants";

export interface UploadExportResult {
  fileURL: string;
  storagePath: string;
}

// ─── Upload exported DOCX blob to Firebase Storage ────────────────────────────

export async function uploadExportedReport(
  blob: Blob,
  reportId: string,
  fileName: string
): Promise<UploadExportResult> {
  try {
    const timestamp = Date.now();
    const safeName = fileName
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .substring(0, 80);
    const storagePath = `${STORAGE_PATHS.GENERATED_REPORTS}/${reportId}_${timestamp}_${safeName}`;

    const storageRef = ref(storage, storagePath);

    await uploadBytes(storageRef, blob, {
      contentType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const fileURL = await getDownloadURL(storageRef);

    return { fileURL, storagePath };
  } catch (error) {
    console.error("Error uploading exported report:", error);
    throw new Error(
      "Failed to upload exported report. Download still completed."
    );
  }
}
