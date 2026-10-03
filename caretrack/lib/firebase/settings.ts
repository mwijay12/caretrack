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
import { CenterSettings, CenterPreset } from "@/types";
import { uploadCenterLogoCloudinary } from "@/lib/cloudinary";
import { DEFAULT_SIDEBAR_SETTINGS } from "@/lib/sidebarConfig";

// ─── Center Presets for Multi-Center Deployment ──────────────────────────────

export const CENTER_PRESETS: CenterPreset[] = [
  {
    id: "jerusalem",
    name: "Jerusalem Children's Home Foundation",
    shortName: "Jerusalem Home",
    location: "Kigamboni, Dar es Salaam",
    settings: {
      centerId: "jerusalem",
      centerName: "Jerusalem Children's Home Foundation",
      registrationNumber: "DCS/TZ/KGB/2021/048",
      centerAddress: "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania",
      district: "Kigamboni",
      region: "Dar es Salaam",
      country: "Tanzania",
      centerPhone: "+255 754 711 218",
      centerEmail: "jjcjerusalem@gmail.com",
      website: "https://jerusalem.or.tz",
      founder: "Madam Upendo Nelson Ngoda",
      directorName: "Madam Upendo Nelson Ngoda",
      mission: "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.",
      vision: "To be home where children living in difficult situations get a chance of starting the new life from early childhood (new life, new beginning).",
      tagline: "Bringing hope and new beginnings to every child in need. You're the hope of others.",
      services: [
        "Child Care & Shelter",
        "Emotional & Psychological Care",
        "Healthcare & Nutrition",
        "Education Support & Sunray School",
        "Community Outreach & Reintegration"
      ],
      logoURL: "/logo1.png",
      pdpcRegistrationNumber: "PDPC/TZ/2024/00842",
      dataProtectionOfficer: "David Mwijay",
      dpoContact: "+255 754 711 218",
      retentionPeriod: "7 years post-discharge / Until child attains 21 years",
      retentionPolicySummary: "Under the Tanzania Personal Data Protection Act 2022 & Law of the Child Act 2009, child records are kept confidential during custody and retained for 7 years post-discharge before secure archiving.",
      lawfulBasis: "Section 30, PDPA 2022 — Statutory Child Protection & Legal Custody Mandate",
      pdpcCompliant: true,
    }
  },
  {
    id: "amani",
    name: "Amani Children's Village",
    shortName: "Amani Village",
    location: "Moshi / Arusha, Tanzania",
    settings: {
      centerId: "amani",
      centerName: "Amani Children's Village",
      registrationNumber: "DCS/TZ/KLM/2019/012",
      centerAddress: "Maili Sita, Moshi-Arusha Road, Kilimanjaro, Tanzania",
      district: "Moshi",
      region: "Kilimanjaro",
      country: "Tanzania",
      centerPhone: "+255 784 100 200",
      centerEmail: "info@amanivillage.or.tz",
      website: "https://amanivillage.or.tz",
      founder: "Community Trustees & Social Welfare",
      directorName: "Director Joseph M. Tarimo",
      mission: "Rescuing, rehabilitating, and reintegrating vulnerable and orphaned children into loving, secure communities.",
      vision: "A world where every vulnerable child flourishes in dignity, education, and holistic care.",
      tagline: "Nurturing children, restoring family hope.",
      services: [
        "Emergency Rescue & Intake",
        "Primary Education & Day Care",
        "Medical Rehabilitation",
        "Family Reunification & Foster Tracking"
      ],
      logoURL: "/logo1.png",
      pdpcRegistrationNumber: "PDPC/TZ/2024/01190",
      dataProtectionOfficer: "Grace K. Lyimo",
      dpoContact: "+255 784 100 200",
      retentionPeriod: "7 years post-discharge / Until age 21",
      retentionPolicySummary: "Records preserved in encrypted digital archives strictly for statutory compliance with the Social Welfare Commissioner and PDPC Tanzania.",
      lawfulBasis: "Section 30, PDPA 2022 — Judicial Custody & Social Welfare Care",
      pdpcCompliant: true,
    }
  },
  {
    id: "upendo",
    name: "Upendo Orphanage & Child Care Centre",
    shortName: "Upendo Centre",
    location: "Chamwino, Dodoma, Tanzania",
    settings: {
      centerId: "upendo",
      centerName: "Upendo Orphanage & Child Care Centre",
      registrationNumber: "DCS/TZ/DDM/2022/077",
      centerAddress: "Area C, Near District Hospital, Chamwino, Dodoma, Tanzania",
      district: "Chamwino",
      region: "Dodoma",
      country: "Tanzania",
      centerPhone: "+255 713 555 888",
      centerEmail: "contact@upendocare.or.tz",
      website: "https://upendocare.or.tz",
      founder: "Rev. Thomas & Sarah Malecela",
      directorName: "Mama Sarah Malecela",
      mission: "To provide safe sanctuary, early childhood development, medical care, and quality primary schooling to parentless children.",
      vision: "Empowering disadvantaged children to grow into self-reliant, ethical, and educated citizens.",
      tagline: "Love in action for every child.",
      services: [
        "Infant Nursery & Daycare",
        "Holistic Child Nutrition",
        "Primary School Tutoring",
        "Psychosocial Counseling"
      ],
      logoURL: "/logo1.png",
      pdpcRegistrationNumber: "PDPC/TZ/2024/01455",
      dataProtectionOfficer: "Ester Ndahani",
      dpoContact: "+255 713 555 888",
      retentionPeriod: "7 years post-discharge / Until age 21",
      retentionPolicySummary: "Governed under the Data Protection Act 2022. Personal identities of wards are shielded from public media and unvetted visitors.",
      lawfulBasis: "Section 30, PDPA 2022 — Social Welfare Placement Order",
      pdpcCompliant: true,
    }
  },
  {
    id: "custom",
    name: "Standard Children's Care Centre (Custom Template)",
    shortName: "Care Centre",
    location: "Tanzania",
    settings: {
      centerId: "custom",
      centerName: "Children's Care & Orphanage Centre",
      registrationNumber: "DCS/TZ/REG/2024/000",
      centerAddress: "P.O. Box 000, District, Region, Tanzania",
      district: "District",
      region: "Region",
      country: "Tanzania",
      centerPhone: "+255 000 000 000",
      centerEmail: "info@carecentre.or.tz",
      website: "https://carecentre.or.tz",
      founder: "Center Leadership & Board",
      directorName: "Center Director",
      mission: "Dedicated to the rescue, care, education, and holistic development of vulnerable and orphaned children.",
      vision: "A secure and prosperous environment where every child achieves their full potential.",
      tagline: "Empowering children with love, dignity, and education.",
      services: [
        "Child Welfare & Accommodation",
        "Health & Nutritional Care",
        "Formal Education Support",
        "Reintegration Services"
      ],
      logoURL: "/logo1.png",
      pdpcRegistrationNumber: "PDPC/TZ/PENDING",
      dataProtectionOfficer: "Compliance & Welfare Officer",
      dpoContact: "+255 000 000 000",
      retentionPeriod: "7 years post-discharge / Until age 21",
      retentionPolicySummary: "Child profiles and case files are confidential documents under the Tanzania Personal Data Protection Act, 2022.",
      lawfulBasis: "Section 30, PDPA 2022 — Child Welfare Placement Mandate",
      pdpcCompliant: true,
    }
  }
];

// ─── Default center settings ──────────────────────────────────────────────────

export const DEFAULT_CENTER_SETTINGS: CenterSettings = {
  centerId: "jerusalem",
  centerName: "Jerusalem Children's Home Foundation",
  registrationNumber: "DCS/TZ/KGB/2021/048",
  centerAddress: "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania",
  district: "Kigamboni",
  region: "Dar es Salaam",
  country: "Tanzania",
  centerPhone: "+255 754 711 218",
  centerEmail: "jjcjerusalem@gmail.com",
  website: "https://jerusalem.or.tz",
  founder: "Madam Upendo Nelson Ngoda",
  directorName: "Madam Upendo Nelson Ngoda",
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
  // PDPC & Data Protection
  pdpcRegistrationNumber: "PDPC/TZ/2024/00842",
  dataProtectionOfficer: "David Mwijay",
  dpoContact: "+255 754 711 218",
  retentionPeriod: "7 years post-discharge / Until age 21",
  retentionPolicySummary: "Under the Tanzania Personal Data Protection Act 2022 & Law of the Child Act 2009, child records are kept confidential during custody and retained for 7 years post-discharge before secure archiving.",
  lawfulBasis: "Section 30, PDPA 2022 — Statutory Child Protection & Legal Custody Mandate",
  pdpcCompliant: true,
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

// ─── Apply Center Preset ─────────────────────────────────────────────────────

export async function applyCenterPreset(
  presetId: string,
  userId: string,
  userName?: string,
  userRole?: string
): Promise<CenterSettings> {
  const preset = CENTER_PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    throw new Error(`Center preset '${presetId}' not found.`);
  }

  const current = await getCenterSettings().catch(() => DEFAULT_CENTER_SETTINGS);

  const newSettings: CenterSettings = {
    ...current,
    ...preset.settings,
    centerId: preset.id,
    updatedAt: new Date().toISOString(),
    updatedBy: userId,
  };

  await saveCenterSettings(newSettings, userId, userName, userRole);
  return newSettings;
}

