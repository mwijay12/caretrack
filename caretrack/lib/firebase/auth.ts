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

// Sign in with Google — always forces the account chooser so that
// shared devices / other users can pick their own Google account
// instead of silently reusing the last signed-in one.
export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;
    const role = await getUserRole(user);
    logLogin(user.uid, user.displayName || user.email || "User", role || "viewer");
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

// Get the role from the user's ID token claims.
// Returns null when no role claim exists so callers can decide:
// admin allow-list / Firestore staff profile / safe viewer fallback.
// (Never default to "manager" here — that would promote every new
// Google user to manager before AuthContext has classified them.)
export async function getUserRole(user: User): Promise<UserRole | null> {
  try {
    const tokenResult = await getIdTokenResult(user, true); // force refresh
    const role = tokenResult.claims.role as UserRole | undefined;
    if (role === "manager" || role === "social_worker" || role === "assistant" || role === "viewer") {
      return role;
    }
    return null;
  } catch {
    return null;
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
    "auth/popup-closed-by-user": "Google sign-in was closed before finishing. Please try again.",
    "auth/cancelled-popup-request": "Another sign-in popup is already open. Please try again.",
    "auth/popup-blocked": "Your browser blocked the Google popup. Allow popups for this site and try again.",
    "auth/operation-not-allowed": "Google sign-in is not enabled for this project. Contact your manager.",
    "auth/unauthorized-domain": "This domain is not authorized for sign-in. Contact your manager to allowlist it in Firebase Console.",
    "auth/account-exists-with-different-credential": "This email is already registered with a different sign-in method. Use email & password instead.",
    "auth/popup-redirect-cancelled": "Sign-in was cancelled. Please try again.",
    "auth/redirect-cancelled-by-user": "Sign-in was cancelled. Please try again.",
  };
  return errors[code] || "An unexpected error occurred. Please try again.";
}

// Subscribe to auth state changes
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
