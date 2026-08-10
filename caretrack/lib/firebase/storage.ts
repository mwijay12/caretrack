import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "./config";
import {
  uploadChildPhotoCloudinary,
  uploadStaffPhotoCloudinary,
  uploadChildDocCloudinary,
} from "@/lib/cloudinary";

export interface UploadResult {
  url: string;
  storagePath: string;
}

export async function uploadFile(
  file: File,
  storagePath: string,
  onProgress?: (progress: number) => void
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(Math.round(progress));
      },
      (error) => {
        reject(error);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve({ url, storagePath });
      }
    );
  });
}

export async function deleteFile(storagePath: string): Promise<void> {
  try {
    const fileRef = ref(storage, storagePath);
    await deleteObject(fileRef);
  } catch (error) {
    console.error("Error deleting file from storage:", error);
    throw error;
  }
}

export async function uploadChildPhoto(
  file: File,
  childId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Invalid file type. Only JPG, PNG and WebP images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Photo size must be less than 5MB.");
  }

  // 1. Try Cloudinary upload (Same-Origin Server API route — No CORS issue)
  try {
    if (onProgress) onProgress(30);
    const cloudinaryUrl = await uploadChildPhotoCloudinary(file);
    if (onProgress) onProgress(100);
    return cloudinaryUrl;
  } catch (cloudinaryErr) {
    console.warn("Cloudinary upload failed, attempting Firebase Storage fallback:", cloudinaryErr);
  }

  // 2. Fallback to Firebase Storage
  const ext = file.name.split(".").pop() || "jpg";
  const storagePath = `children/photos/${childId}_${Date.now()}.${ext}`;
  const result = await uploadFile(file, storagePath, onProgress);
  return result.url;
}

export async function uploadStaffPhoto(
  file: File,
  staffId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Invalid file type. Only JPG, PNG and WebP images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Photo size must be less than 5MB.");
  }

  // 1. Try Cloudinary upload (Same-Origin Server API route — No CORS issue)
  try {
    if (onProgress) onProgress(30);
    const cloudinaryUrl = await uploadStaffPhotoCloudinary(file);
    if (onProgress) onProgress(100);
    return cloudinaryUrl;
  } catch (cloudinaryErr) {
    console.warn("Cloudinary upload failed, attempting Firebase Storage fallback:", cloudinaryErr);
  }

  // 2. Fallback to Firebase Storage
  const ext = file.name.split(".").pop() || "jpg";
  const storagePath = `staff/photos/${staffId}_${Date.now()}.${ext}`;
  const result = await uploadFile(file, storagePath, onProgress);
  return result.url;
}

export interface DocumentUploadResult {
  url: string;
  storagePath: string;
  fileType: string;
  name: string;
}

export async function uploadLegalDocument(
  file: File,
  childId: string,
  onProgress?: (progress: number) => void
): Promise<DocumentUploadResult> {
  // Validate file type
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Invalid file type. Only PDF, DOC, DOCX, JPG, and PNG files are allowed."
    );
  }

  // Validate size (max 10MB for documents)
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File must be smaller than 10MB.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";

  // 1. Try Cloudinary upload (Same-Origin Server API route — No CORS issue)
  try {
    if (onProgress) onProgress(30);
    const cloudRes = await uploadChildDocCloudinary(file);
    if (onProgress) onProgress(100);
    return {
      url: cloudRes.url,
      storagePath: cloudRes.publicId,
      fileType: ext,
      name: file.name,
    };
  } catch (cloudinaryErr) {
    console.warn("Cloudinary document upload failed, attempting Firebase Storage fallback:", cloudinaryErr);
  }

  // 2. Fallback to Firebase Storage
  const timestamp = Date.now();
  const safeName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .substring(0, 50);
  const storagePath = `children/documents/${childId}/${timestamp}_${safeName}`;

  const result = await uploadFile(file, storagePath, onProgress);

  return {
    url: result.url,
    storagePath,
    fileType: ext,
    name: file.name,
  };
}
