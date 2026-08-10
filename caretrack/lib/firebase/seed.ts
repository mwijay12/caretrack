import { collection, doc, setDoc, addDoc, getDocs } from "firebase/firestore";
import { db } from "./config";
import { COLLECTIONS, SETTINGS_DOC_ID } from "@/constants";

export async function checkDatabaseEmpty(): Promise<boolean> {
  try {
    const childrenSnap = await getDocs(collection(db, COLLECTIONS.CHILDREN));
    return childrenSnap.empty;
  } catch {
    return true;
  }
}

export async function seedInitialDatabase(userId: string = "system"): Promise<{ success: boolean; message: string }> {
  try {
    const now = new Date().toISOString();

    // 1. Seed Center Settings (Dar es Salaam, Tanzania)
    const settingsRef = doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID);
    await setDoc(
      settingsRef,
      {
        centerName: "CareTrack Children's Center - Dar es Salaam",
        centerAddress: "Plot 45, Mikocheni B, P.O. Box 9876, Dar es Salaam, Tanzania",
        centerPhone: "+255 754 123 456",
        centerEmail: "info@carecentre-dar.or.tz",
        logoURL: "",
        logoStoragePath: "",
        dateFormat: "DD/MM/YYYY",
        updatedAt: now,
        updatedBy: userId,
      },
      { merge: true }
    );

    // 2. Seed Sample Children (Tanzania Profiles)
    const childrenRef = collection(db, COLLECTIONS.CHILDREN);
    const sampleChildren = [
      {
        name: "Baraka Juma",
        fullName: "Baraka Juma",
        dob: "2016-05-12",
        gender: "male",
        admissionDate: "2023-01-15",
        educationLevel: "Grade 3",
        healthNotes: "No known allergies, fully vaccinated.",
        healthInfo: "No known allergies, fully vaccinated.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Neema Ally",
        fullName: "Neema Ally",
        dob: "2014-11-20",
        gender: "female",
        admissionDate: "2022-09-01",
        educationLevel: "Grade 5",
        healthNotes: "Mild asthma, carries inhaler.",
        healthInfo: "Mild asthma, carries inhaler.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Asha Said",
        fullName: "Asha Said",
        dob: "2018-03-04",
        gender: "female",
        admissionDate: "2024-02-10",
        educationLevel: "PP2",
        healthNotes: "Lactose intolerant.",
        healthInfo: "Lactose intolerant.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Kelvin Joseph",
        fullName: "Kelvin Joseph",
        dob: "2015-08-19",
        gender: "male",
        admissionDate: "2023-06-18",
        educationLevel: "Grade 4",
        healthNotes: "Good general health.",
        healthInfo: "Good general health.",
        status: "active",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
    ];

    for (const child of sampleChildren) {
      await addDoc(childrenRef, child);
    }

    // 3. Seed Sample Staff (Tanzania Staff)
    const staffRef = collection(db, COLLECTIONS.STAFF);
    const sampleStaff = [
      {
        name: "Fatma Salum",
        fullName: "Fatma Salum",
        position: "Senior Social Worker",
        role: "manager",
        phone: "+255 788 234 567",
        isActive: true,
        notes: "Oversees child welfare and integration in Kinondoni district.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
      {
        name: "Rashid Ally",
        fullName: "Rashid Ally",
        position: "Caregiver & Resident Assistant",
        role: "assistant",
        phone: "+255 655 345 678",
        isActive: true,
        notes: "Night shift lead caregiver.",
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
      },
    ];

    for (const staffMember of sampleStaff) {
      await addDoc(staffRef, staffMember);
    }

    return {
      success: true,
      message: "Database successfully seeded with Dar es Salaam center settings, children profiles, and staff records!",
    };
  } catch (error) {
    const err = error as Error;
    console.error("Failed to seed database:", err);
    return {
      success: false,
      message: err.message || "Failed to seed database.",
    };
  }
}
