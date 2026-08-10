"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { User, getIdTokenResult } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { onAuthChange, getUserRole } from "@/lib/firebase/auth";
import { syncUserProfile, getUserProfile } from "@/lib/firebase/firestore";
import { setSessionCookie, clearSessionCookie } from "@/lib/cookies";
import { UserProfile, UserRole } from "@/types";

// ─── Context Shape ─────────────────────────────────────────────────────────────

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  isManager: boolean;
  isSocialWorker: boolean;
  isAssistant: boolean;
  isAuthenticated: boolean;
  refreshRole: () => Promise<void>;
}

// ─── Context Creation ──────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  role: null,
  loading: true,
  isManager: false,
  isSocialWorker: false,
  isAssistant: false,
  isAuthenticated: false,
  refreshRole: async () => {},
});

// ─── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  // Force-refresh the token and re-read claims
  const refreshRole = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const tokenResult = await getIdTokenResult(auth.currentUser, true);
      const freshRole = tokenResult.claims.role as UserRole;
      setRole(freshRole || null);
    } catch {
      setRole(null);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          // Get role from custom claims or default manager
          const userRole = await getUserRole(firebaseUser);
          const effectiveRole = userRole || "manager";
          setRole(effectiveRole);
          setSessionCookie(effectiveRole);

          // Sync and fetch Firestore profile
          await syncUserProfile(firebaseUser.uid, {
            email: firebaseUser.email || "",
            role: effectiveRole,
            photoURL: firebaseUser.photoURL || "",
          }).catch((err) => console.warn("Profile sync warning:", err));

          const userProfile = await getUserProfile(firebaseUser.uid);
          setProfile(userProfile);
        } catch (error) {
          console.warn("Auth profile resolution warning:", error);
        }
      } else {
        // Signed out
        setUser(null);
        setProfile(null);
        setRole(null);
        clearSessionCookie();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value: AuthContextType = {
    user,
    profile,
    role,
    loading,
    isManager: role === "manager",
    isSocialWorker: role === "social_worker",
    isAssistant: role === "assistant",
    isAuthenticated: !!user,
    refreshRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
