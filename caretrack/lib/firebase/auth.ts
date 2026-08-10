import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  getIdTokenResult,
} from "firebase/auth";
import { auth } from "./config";
import { UserRole } from "@/types";
import { logLogin, logLogout } from "@/lib/audit/logger";

// Sign in with email and password
export async function signIn(email: string, password: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;
    const role = await getUserRole(user);
    logLogin(user.uid, user.displayName || user.email || "User", role || "assistant");
    return { user, error: null };
  } catch (error) {
    const errorCode = (error as { code?: string })?.code || "";
    return { user: null, error: parseAuthError(errorCode) };
  }
}

// Sign in with Google
export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;
    const role = await getUserRole(user);
    logLogin(user.uid, user.displayName || user.email || "User", role || "assistant");
    return { user, error: null };
  } catch (error) {
    const errorCode = (error as { code?: string })?.code || "";
    return { user: null, error: parseAuthError(errorCode) };
  }
}

// Sign out
export async function signOut() {
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const role = await getUserRole(currentUser);
      logLogout(currentUser.uid, currentUser.displayName || currentUser.email || "User", role || "assistant");
    }
    await firebaseSignOut(auth);
    return { error: null };
  } catch {
    return { error: "Failed to sign out. Please try again." };
  }
}

// Get the role from the user's ID token claims
export async function getUserRole(user: User): Promise<UserRole | null> {
  try {
    const tokenResult = await getIdTokenResult(user, true); // force refresh
    const role = tokenResult.claims.role as UserRole;
    return role || "manager";
  } catch {
    return "manager";
  }
}

// Force refresh the ID token (call after role is assigned)
export async function refreshUserToken(user: User): Promise<void> {
  await user.getIdToken(true);
}

// Parse Firebase auth error codes into readable messages
export function parseAuthError(code: string): string {
  const errors: Record<string, string> = {
    "auth/user-not-found": "No account found with this email address.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-disabled": "This account has been disabled. Contact your manager.",
    "auth/too-many-requests": "Too many failed attempts. Please try again later.",
    "auth/network-request-failed": "Network error. Check your connection.",
    "auth/invalid-credential": "Invalid email or password. Please try again.",
  };
  return errors[code] || "An unexpected error occurred. Please try again.";
}

// Subscribe to auth state changes
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
