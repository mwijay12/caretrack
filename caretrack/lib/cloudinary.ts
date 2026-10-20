import { compressImage } from "@/lib/utils/imageCompressor";
import { auth } from "@/lib/firebase/config";

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  resourceType: string;
}

export async function uploadToCloudinary(
  file: File,
  folder = "caretrack/uploads",
  shouldCompress = true
): Promise<UploadResult> {
  try {
    let fileToUpload = file;

    // Compress images before upload if requested
    if (shouldCompress && file.type.startsWith("image/")) {
      fileToUpload = await compressImage(file);
    }

    const formData = new FormData();
    formData.append("file", fileToUpload);
    formData.append("folder", folder);

    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("You must be signed in to upload files.");
    }
    const idToken = await currentUser.getIdToken();

    const response = await fetch("/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Upload failed");
    }

    const data = await response.json();
    return {
      url: data.url,
      publicId: data.publicId,
      format: data.format,
      resourceType: data.resourceType,
    };
  } catch (error) {
    const err = error as Error;
    console.error("uploadToCloudinary error:", err);
    throw new Error(err.message || "Failed to upload media.");
  }
}

// ─── Specialized upload helpers ───────────────────────────────────────────────

export async function uploadChildPhotoCloudinary(file: File): Promise<string> {
  const result = await uploadToCloudinary(file, "caretrack/children/photos");
  return result.url;
}

export async function uploadChildDocCloudinary(file: File): Promise<UploadResult> {
  return uploadToCloudinary(file, "caretrack/children/documents", false);
}

export async function uploadStaffPhotoCloudinary(file: File): Promise<string> {
  const result = await uploadToCloudinary(file, "caretrack/staff/photos");
  return result.url;
}

export async function uploadCenterLogoCloudinary(file: File): Promise<UploadResult> {
  return uploadToCloudinary(file, "caretrack/settings/logo");
}

export async function uploadMediaVideoCloudinary(file: File): Promise<UploadResult> {
  return uploadToCloudinary(file, "caretrack/videos", false);
}
