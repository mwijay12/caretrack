import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "@/lib/firebase/config";
import {
  COLLECTIONS,
  SETTINGS_DOC_ID,
  STORAGE_PATHS,
} from "@/constants";
import { CenterSettings } from "@/types";
import { uploadCenterLogoCloudinary } from "@/lib/cloudinary";
import { DEFAULT_SIDEBAR_SETTINGS } from "@/lib/sidebarConfig";

// ─── Default center settings ──────────────────────────────────────────────────

export const DEFAULT_CENTER_SETTINGS: CenterSettings = {
  centerName: "Jerusalem Children's Home Foundation",
  centerAddress: "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania",
  centerPhone: "+255 754 711 218",
  centerEmail: "jjcjerusalem@gmail.com",
  website: "https://jerusalem.or.tz",
  founder: "Madam Upendo Nelson Ngoda",
  mission: "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.",
  vision: "To be home where children living in difficult situations get a chance of starting the new life from early childhood (new life, new beginning).",
  tagline: "Bringing hope and new beginnings to every child in need. You're the hope of others.",
  services: [
    "Child Care",
    "Emotional Care",
    "Psychological Care",
    "Healthcare & Nutrition",
    "Education Support & Sunray School",
    "Community Outreach & Reintegration"
  ],
  logoURL: "/logo1.png",
  logoStoragePath: "",
  dateFormat: "DD/MM/YYYY",
  sidebarSettings: DEFAULT_SIDEBAR_SETTINGS,
  updatedAt: new Date().toISOString(),
  updatedBy: "",
};

// ─── Fetch center settings ────────────────────────────────────────────────────

export async function getCenterSettings(): Promise<CenterSettings> {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);
    const snap = await getDoc(docRef);

    if (!snap.exists()) {
      return DEFAULT_CENTER_SETTINGS;
    }

    return {
      ...DEFAULT_CENTER_SETTINGS,
      ...snap.data(),
    } as CenterSettings;
  } catch (error) {
    console.error("Error fetching center settings:", error);
    throw new Error("Failed to load center settings.");
  }
}

// ─── Real-time Center Settings Subscription ───────────────────────────────────

export function subscribeCenterSettings(
  onUpdate: (settings: CenterSettings) => void,
  onError?: (err: Error) => void
): () => void {
  const docRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(DEFAULT_CENTER_SETTINGS);
      } else {
        onUpdate({
          ...DEFAULT_CENTER_SETTINGS,
          ...snap.data(),
        } as CenterSettings);
      }
    },
    (err) => {
      console.error("Error subscribing to center settings:", err);
      if (onError) onError(err);
    }
  );
}

import { logSettingsUpdate } from "@/lib/audit/logger";

// ─── Save center settings ─────────────────────────────────────────────────────

export async function saveCenterSettings(
  data: Partial<CenterSettings>,
  userId: string,
  userName?: string,
  userRole?: string
): Promise<void> {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);

    await setDoc(
      docRef,
      {
        ...data,
        updatedAt: new Date().toISOString(),
        updatedBy: userId,
      },
      { merge: true }
    );

    const changedKeys = Object.keys(data).filter((k) => k !== "updatedAt" && k !== "updatedBy");
    logSettingsUpdate(
      { id: userId, name: userName || "Manager", role: userRole || "manager" },
      changedKeys.length > 0 ? changedKeys : ["center settings"]
    );
  } catch (error) {
    console.error("Error saving center settings:", error);
    throw new Error("Failed to save center settings.");
  }
}

// ─── Upload center logo ───────────────────────────────────────────────────────

export interface LogoUploadResult {
  logoURL: string;
  logoStoragePath: string;
}

export async function uploadCenterLogo(
  file: File,
  existingPath?: string
): Promise<LogoUploadResult> {
  try {
    // Try Cloudinary upload
    try {
      const cloudinaryResult = await uploadCenterLogoCloudinary(file);
      return {
        logoURL: cloudinaryResult.url,
        logoStoragePath: cloudinaryResult.publicId,
      };
    } catch (cloudinaryErr) {
      console.warn("Cloudinary upload failed, falling back to Firebase Storage:", cloudinaryErr);
    }

    // Fallback to Firebase Storage
    if (existingPath && !existingPath.startsWith("caretrack/")) {
      try {
        const oldRef = ref(storage, existingPath);
        await deleteObject(oldRef);
      } catch {}
    }

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error("Logo file must be smaller than 2MB.");
    }

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (!allowed.includes(file.type)) {
      throw new Error("Logo must be a JPEG, PNG, WebP, or SVG file.");
    }

    const ext = file.name.split(".").pop() || "png";
    const storagePath = `${STORAGE_PATHS.SETTINGS_LOGO}/logo_${Date.now()}.${ext}`;
    const storageRef = ref(storage, storagePath);

    await uploadBytes(storageRef, file, {
      contentType: file.type,
    });

    const logoURL = await getDownloadURL(storageRef);

    return { logoURL, logoStoragePath: storagePath };
  } catch (error) {
    const err = error as Error;
    console.error("Error uploading logo:", error);
    throw new Error(err.message || "Failed to upload logo.");
  }
}

// ─── Update user profile in accounts/users collection ────────────────────────

export async function updateUserProfile(
  uid: string,
  data: { displayName: string; phone: string }
): Promise<void> {
  try {
    const docRef = doc(db, COLLECTIONS.USERS, uid);
    await setDoc(
      docRef,
      {
        name: data.displayName,
        phone: data.phone,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw new Error("Failed to update profile.");
  }
}

// ─── Fetch user profile from users collection ────────────────────────────────

export async function getUserProfile(
  uid: string
): Promise<{ displayName: string; phone: string } | null> {
  try {
    const docRef = doc(db, COLLECTIONS.USERS, uid);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      displayName: data.name || data.displayName || "",
      phone: data.phone || "",
    };
  } catch {
    return null;
  }
}
