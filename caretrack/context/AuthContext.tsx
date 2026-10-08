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
import { DEMO_ENABLED, DEMO_ROLE_KEY, DEMO_STORAGE_KEY } from "@/lib/demo/config";

// ─── Context Shape ─────────────────────────────────────────────────────────────

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  isManager: boolean;
  isSocialWorker: boolean;
  isAssistant: boolean;
  isViewer: boolean;
  isAuthenticated: boolean;
  isDemo: boolean;
  isGoogleEvaluator: boolean;
  refreshRole: () => Promise<void>;
  enterDemoMode: (role?: UserRole) => void;
  switchDemoRole: (role: UserRole) => void;
  exitDemoMode: () => void;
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
  isViewer: false,
  isAuthenticated: false,
  isDemo: false,
  isGoogleEvaluator: false,
  refreshRole: async () => {},
  enterDemoMode: () => {},
  switchDemoRole: () => {},
  exitDemoMode: () => {},
});

// ─── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [isGoogleEvaluator, setIsGoogleEvaluator] = useState(false);
  const [loading, setLoading] = useState(true);

  const enterDemoMode = useCallback((demoRole: UserRole = "viewer") => {
    if (!DEMO_ENABLED) return;
    setIsDemo(true);
    setIsGoogleEvaluator(false);
    setRole(demoRole);
    setSessionCookie(demoRole);
    if (typeof window !== "undefined") {
      localStorage.setItem(DEMO_STORAGE_KEY, "true");
      localStorage.setItem(DEMO_ROLE_KEY, demoRole);
      localStorage.removeItem(DEMO_USER_TYPE_KEY);
    }
    const mockProfile: UserProfile = {
      uid: "demo_guest",
      email: "guest-preview@caretrack.local",
      name: "Mgeni (Guest Preview)",
      role: demoRole,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as unknown as UserProfile;
    setProfile(mockProfile);
    setUser({
      uid: "demo_guest",
      email: "guest-preview@caretrack.local",
      displayName: "Mgeni (Guest Preview)",
    } as unknown as User);
  }, []);

  const switchDemoRole = useCallback((newRole: UserRole) => {
    if (!isDemo) return;
    setRole(newRole);
    setSessionCookie(newRole);
    if (typeof window !== "undefined") {
      localStorage.setItem(DEMO_ROLE_KEY, newRole);
    }
    setProfile((prev) => (prev ? { ...prev, role: newRole } : prev));
  }, [isDemo]);

  const exitDemoMode = useCallback(async () => {
    setIsDemo(false);
    setIsGoogleEvaluator(false);
    setUser(null);
    setProfile(null);
    setRole(null);
    clearSessionCookie();
    if (typeof window !== "undefined") {
      localStorage.removeItem(DEMO_STORAGE_KEY);
      localStorage.removeItem(DEMO_ROLE_KEY);
      localStorage.removeItem(DEMO_USER_TYPE_KEY);
    }
    try {
      const { signOut } = await import("@/lib/firebase/auth");
      await signOut();
    } catch {
      // Ignore signOut errors
    }
  }, []);

  // Force-refresh the token and re-read claims
  const refreshRole = useCallback(async () => {
    if (isDemo && !isGoogleEvaluator) return;
    if (!auth.currentUser) return;
    try {
      const tokenResult = await getIdTokenResult(auth.currentUser, true);
      const freshRole = tokenResult.claims.role as UserRole;
      if (freshRole) {
        setRole(freshRole);
      }
    } catch {
      // Keep existing role
    }
  }, [isDemo, isGoogleEvaluator]);

  useEffect(() => {
    // Check if guest preview was persisted
    const storedDemo = typeof window !== "undefined" ? localStorage.getItem(DEMO_STORAGE_KEY) : null;
    const storedUserType = typeof window !== "undefined" ? localStorage.getItem(DEMO_USER_TYPE_KEY) : null;
    const storedRole = (typeof window !== "undefined" ? localStorage.getItem(DEMO_ROLE_KEY) : null) as UserRole | null;

    if (storedDemo === "true" && storedUserType !== "google_evaluator") {
      enterDemoMode(storedRole || "viewer");
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const { isAuthorizedProductionAdmin } = await import("@/lib/demo/config");
          const userEmail = firebaseUser.email || "";
          const isAdmin = isAuthorizedProductionAdmin(userEmail);

          // Check if there is an existing production profile in Firestore
          const existingProfile = await getUserProfile(firebaseUser.uid);

          if (isAdmin) {
            // Authorized Altraware Core Team / Center Owner — full production manager
            setIsDemo(false);
            setIsGoogleEvaluator(false);
            const userRole = (await getUserRole(firebaseUser)) || "manager";
            setRole(userRole);
            setSessionCookie(userRole);
            if (typeof window !== "undefined") {
              localStorage.removeItem(DEMO_STORAGE_KEY);
              localStorage.removeItem(DEMO_ROLE_KEY);
              localStorage.removeItem(DEMO_USER_TYPE_KEY);
            }

            await syncUserProfile(firebaseUser.uid, {
              email: userEmail,
              name: firebaseUser.displayName || userEmail.split("@")[0],
              role: userRole,
              photoURL: firebaseUser.photoURL || "",
            }).catch((err) => console.warn("Profile sync warning:", err));

            const profileData = await getUserProfile(firebaseUser.uid);
            setProfile(profileData);
          } else if (existingProfile && existingProfile.isActive && existingProfile.role && existingProfile.role !== "viewer") {
            // Recognized center staff member with active role assigned by manager
            setIsDemo(false);
            setIsGoogleEvaluator(false);
            setRole(existingProfile.role);
            setSessionCookie(existingProfile.role);
            if (typeof window !== "undefined") {
              localStorage.removeItem(DEMO_STORAGE_KEY);
              localStorage.removeItem(DEMO_ROLE_KEY);
              localStorage.removeItem(DEMO_USER_TYPE_KEY);
            }
            setProfile(existingProfile);
          } else {
            // External user / Google evaluator entering the platform
            // Safely assign Demo & Promo Showcase Mode!
            const chosenRole = storedRole || "viewer";
            setIsDemo(true);
            setIsGoogleEvaluator(true);
            setRole(chosenRole);
            setSessionCookie(chosenRole);

            if (typeof window !== "undefined") {
              localStorage.setItem(DEMO_STORAGE_KEY, "true");
              localStorage.setItem(DEMO_ROLE_KEY, chosenRole);
              localStorage.setItem(DEMO_USER_TYPE_KEY, "google_evaluator");
            }

            // Create safe in-memory evaluator profile reflecting their Google identity
            const evaluatorProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: userEmail,
              name: firebaseUser.displayName || userEmail.split("@")[0] || "Evaluator",
              role: chosenRole,
              photoURL: firebaseUser.photoURL || "",
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            } as unknown as UserProfile;
            setProfile(evaluatorProfile);
          }
        } catch (error) {
          console.warn("Auth profile resolution warning:", error);
          // Fallback to safe demo viewer
          setIsDemo(true);
          setIsGoogleEvaluator(true);
          setRole("viewer");
          setSessionCookie("viewer");
        }
      } else {
        // Signed out
        setUser(null);
        setProfile(null);
        setRole(null);
        setIsDemo(false);
        setIsGoogleEvaluator(false);
        clearSessionCookie();
        if (typeof window !== "undefined") {
          localStorage.removeItem(DEMO_STORAGE_KEY);
          localStorage.removeItem(DEMO_ROLE_KEY);
          localStorage.removeItem(DEMO_USER_TYPE_KEY);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [enterDemoMode]);

  const value: AuthContextType = {
    user,
    profile,
    role,
    loading,
    isManager: role === "manager",
    isSocialWorker: role === "social_worker",
    isAssistant: role === "assistant",
    isViewer: role === "viewer",
    isAuthenticated: !!user || isDemo,
    isDemo,
    isGoogleEvaluator,
    refreshRole,
    enterDemoMode,
    switchDemoRole,
    exitDemoMode,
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
