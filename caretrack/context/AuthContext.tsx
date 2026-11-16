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
import { isKnownRole, isSuperAdminEmail } from "@/lib/auth/roles";
import {
  DEMO_ENABLED,
  DEMO_ROLE_KEY,
  DEMO_STORAGE_KEY,
  DEMO_USER_TYPE_KEY,
} from "@/lib/demo/config";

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
  isSuperAdmin: boolean;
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
  isSuperAdmin: false,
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
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const enterDemoMode = useCallback((demoRole: UserRole = "viewer") => {
    if (!DEMO_ENABLED) return;
    setIsDemo(true);
    setIsGoogleEvaluator(false);
    setIsSuperAdmin(false);
    setRole(demoRole);
    try {
      // Previewing a manager UI must never unlock manager-only routes.
      // The middleware cookie is always read-only for demo sessions.
      setSessionCookie("viewer");
    } catch {
      // cookies (js-cookie) only work in browser — ignore on server
    }
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, "true");
        localStorage.setItem(DEMO_ROLE_KEY, demoRole);
        // Explicit guest marker so a signed-out Google evaluator
        // demo is never mistaken for a guest preview on next load.
        localStorage.setItem(DEMO_USER_TYPE_KEY, "guest");
      } catch {
        // private-mode storage may throw — demo still works in-memory
      }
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

  const switchDemoRole = useCallback(
    (newRole: UserRole) => {
      if (!isDemo) return;
      setRole(newRole);
      try {
        // The UI may preview another role, but access control stays viewer.
        setSessionCookie("viewer");
      } catch {
        // ignore server-side cookie errors
      }
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(DEMO_ROLE_KEY, newRole);
        } catch {
          // ignore storage errors
        }
      }
      setProfile((prev) => (prev ? { ...prev, role: newRole } : prev));
    },
    [isDemo]
  );

  const exitDemoMode = useCallback(async () => {
    setIsDemo(false);
    setIsGoogleEvaluator(false);
    setIsSuperAdmin(false);
    setUser(null);
    setProfile(null);
    setRole(null);
    try {
      clearSessionCookie();
    } catch {
      // ignore server-side cookie errors
    }
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(DEMO_STORAGE_KEY);
        localStorage.removeItem(DEMO_ROLE_KEY);
        localStorage.removeItem(DEMO_USER_TYPE_KEY);
      } catch {
        // ignore storage errors
      }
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
    const current = auth.currentUser;
    if (!current) return;

    if (isSuperAdminEmail(current.email) && current.emailVerified) {
      setIsSuperAdmin(true);
      setIsDemo(false);
      setIsGoogleEvaluator(false);
      setRole("manager");
      try {
        setSessionCookie("manager");
      } catch {
        // ignore server-side cookie errors
      }
      return;
    }

    if (isDemo && !isGoogleEvaluator) return;
    try {
      const tokenResult = await getIdTokenResult(current, true);
      const freshRole = tokenResult.claims.role;
      if (typeof freshRole === "string" && isKnownRole(freshRole)) {
        setRole(freshRole);
        if (freshRole !== "viewer") {
          setIsDemo(false);
          setIsGoogleEvaluator(false);
        }
        try {
          setSessionCookie(freshRole);
        } catch {
          // ignore server-side cookie errors
        }
      }
    } catch {
      // Keep existing role
    }
  }, [isDemo, isGoogleEvaluator]);

  useEffect(() => {
    // Read persisted demo state synchronously for instant UI,
    // but ALWAYS subscribe to Firebase so Google sign-in works
    // even when a guest preview was stored before.
    const readStoredDemo = () => {
      if (typeof window === "undefined")
        return { storedDemo: null, storedUserType: null, storedRole: null } as {
          storedDemo: string | null;
          storedUserType: string | null;
          storedRole: UserRole | null;
        };
      try {
        return {
          storedDemo: localStorage.getItem(DEMO_STORAGE_KEY),
          storedUserType: localStorage.getItem(DEMO_USER_TYPE_KEY),
          storedRole: localStorage.getItem(DEMO_ROLE_KEY) as UserRole | null,
        };
      } catch {
        return { storedDemo: null, storedUserType: null, storedRole: null };
      }
    };

    const initial = readStoredDemo();
    // Optimistic guest restore (no Firebase user yet). The live
    // onAuthChange below will correct this if a real user is signed in.
    if (initial.storedDemo === "true" && initial.storedUserType !== "google_evaluator") {
      enterDemoMode(initial.storedRole || "viewer");
    }

    const clearDemoStorage = () => {
      if (typeof window === "undefined") return;
      try {
        localStorage.removeItem(DEMO_STORAGE_KEY);
        localStorage.removeItem(DEMO_ROLE_KEY);
        localStorage.removeItem(DEMO_USER_TYPE_KEY);
      } catch {
        // ignore storage errors
      }
    };

    const buildFallbackProfile = (
      firebaseUser: User,
      userEmail: string,
      userRole: UserRole,
      name?: string
    ): UserProfile =>
      ({
        uid: firebaseUser.uid,
        email: userEmail,
        name:
          name ||
          firebaseUser.displayName ||
          userEmail.split("@")[0] ||
          "Staff Member",
        role: userRole,
        photoURL: firebaseUser.photoURL || "",
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }) as unknown as UserProfile;

    const persistEvaluatorDemo = (chosenRole: UserRole) => {
      if (typeof window === "undefined") return;
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, "true");
        localStorage.setItem(DEMO_ROLE_KEY, chosenRole);
        localStorage.setItem(DEMO_USER_TYPE_KEY, "google_evaluator");
      } catch {
        // ignore storage errors
      }
    };

    const enterEvaluatorDemo = (
      firebaseUser: User,
      userEmail: string,
      chosenRole: UserRole
    ) => {
      setIsDemo(true);
      setIsGoogleEvaluator(true);
      setIsSuperAdmin(false);
      setRole(chosenRole);
      try {
        // Demo/evaluator sessions are always read-only to the middleware.
        setSessionCookie("viewer");
      } catch {
        // ignore server-side cookie errors
      }
      persistEvaluatorDemo(chosenRole);
      setProfile(buildFallbackProfile(firebaseUser, userEmail, chosenRole, "Evaluator"));
      setLoading(false);
    };

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      const { storedRole } = readStoredDemo();
      if (firebaseUser) {
        // Wait for verified claims before redirecting an already-mounted login form.
        setLoading(true);
        setUser(firebaseUser);
        const userEmail = firebaseUser.email || "";

        // ── 1. Super admins by exact email ────────────────────────
        if (isSuperAdminEmail(userEmail) && firebaseUser.emailVerified) {
          setIsSuperAdmin(true);
          setIsDemo(false);
          setIsGoogleEvaluator(false);
          setRole("manager");
          try {
            setSessionCookie("manager");
          } catch {
            // ignore server-side cookie errors
          }
          clearDemoStorage();

          // UI is ready — stop loading spinner immediately,
          // then populate profile in the background.
          setLoading(false);

          syncUserProfile(firebaseUser.uid, {
            email: userEmail,
            name: firebaseUser.displayName || userEmail.split("@")[0],
            role: "manager",
            photoURL: firebaseUser.photoURL || "",
          }).catch((err) => console.warn("Profile sync warning:", err));

          getUserProfile(firebaseUser.uid)
            .then((adminProfile) => {
              setProfile(
                adminProfile
                  ? ({ ...adminProfile, role: "manager", isActive: true } as UserProfile)
                  : buildFallbackProfile(firebaseUser, userEmail, "manager")
              );
            })
            .catch((profileErr) => {
              console.warn("Profile read warning:", profileErr);
              setProfile(buildFallbackProfile(firebaseUser, userEmail, "manager"));
            });
          return;
        }

        setIsSuperAdmin(false);

        // ── 2. Production access requires a verified custom claim ──
        // Firestore profile roles are NOT trusted for authentication;
        // only the Admin SDK can issue the { role } claim.
        let claimRole: UserRole | null = null;
        try {
          claimRole = await getUserRole(firebaseUser);
        } catch {
          claimRole = null;
        }

        if (claimRole) {
          setIsDemo(false);
          setIsGoogleEvaluator(false);
          setRole(claimRole);
          try {
            setSessionCookie(claimRole);
          } catch {
            // ignore server-side cookie errors
          }
          clearDemoStorage();

          // UI is ready — stop loading spinner immediately,
          // then populate profile in the background.
          setLoading(false);

          getUserProfile(firebaseUser.uid)
            .then((existingProfile) => {
              if (existingProfile && existingProfile.isActive === false) {
                enterEvaluatorDemo(firebaseUser, userEmail, "viewer");
                return;
              }
              setProfile(
                existingProfile
                  ? ({ ...existingProfile, role: claimRole } as UserProfile)
                  : buildFallbackProfile(firebaseUser, userEmail, claimRole)
              );
            })
            .catch((profileErr) => {
              console.warn("Profile read warning (using claims fallback):", profileErr);
              setProfile(buildFallbackProfile(firebaseUser, userEmail, claimRole));
            });
          return;
        }

        // ── 3. Everyone else: safe, read-only demo ────────────────
        const chosenRole: UserRole = isKnownRole(storedRole) ? storedRole : "viewer";
        enterEvaluatorDemo(firebaseUser, userEmail, chosenRole);
        return;
      }

      // No Firebase session — keep a persisted GUEST preview,
      // but never keep a stale google_evaluator demo after sign-out.
      const current = readStoredDemo();
      if (current.storedDemo === "true" && current.storedUserType !== "google_evaluator") {
        enterDemoMode(current.storedRole || "viewer");
      } else {
        setUser(null);
        setProfile(null);
        setRole(null);
        setIsDemo(false);
        setIsGoogleEvaluator(false);
        setIsSuperAdmin(false);
        try {
          clearSessionCookie();
        } catch {
          // ignore server-side cookie errors
        }
        clearDemoStorage();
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
    isSuperAdmin,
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
