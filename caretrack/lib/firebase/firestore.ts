import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./config";
import { UserProfile, UserRole } from "@/types";
import { COLLECTIONS } from "@/constants";

// Create or update user profile in Firestore on login
export async function syncUserProfile(
  uid: string,
  data: {
    email: string;
    name?: string;
    role?: UserRole;
    phone?: string;
    photoURL?: string;
  }
): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    // First time — create profile
    await setDoc(userRef, {
      uid,
      email: data.email,
      name: data.name || data.email.split("@")[0],
      role: data.role || "manager",
      phone: data.phone || "",
      photoURL: data.photoURL || "",
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    // Subsequent logins — update last seen
    await updateDoc(userRef, {
      updatedAt: serverTimestamp(),
    });
  }
}

// Get a single user profile from Firestore
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, COLLECTIONS.USERS, uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) return null;

    return { id: userSnap.id, ...userSnap.data() } as unknown as UserProfile;
  } catch {
    return null;
  }
}

// Get all user profiles (manager use only)
export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const usersRef = collection(db, COLLECTIONS.USERS);
    const q = query(usersRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        uid: data.uid || doc.id,
        ...data,
      } as unknown as UserProfile;
    });
  } catch {
    return [];
  }
}

// Update user profile fields
export async function updateUserProfile(
  uid: string,
  data: Partial<UserProfile>
): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}
