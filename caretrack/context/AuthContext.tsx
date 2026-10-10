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
    try {
      setSessionCookie(demoRole);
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
        setSessionCookie(newRole);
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

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      const { storedRole } = readStoredDemo();
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const { isAuthorizedProductionAdmin } = await import("@/lib/demo/config");
          const userEmail = firebaseUser.email || "";
          const isAdmin = isAuthorizedProductionAdmin(userEmail);

          // Check if there is an existing production profile in Firestore.
          // A permission-denied / offline read must NOT lock staff out —
          // fall back to claims instead of forcing demo mode.
          let existingProfile: UserProfile | null = null;
          try {
            existingProfile = await getUserProfile(firebaseUser.uid);
          } catch (profileErr) {
            console.warn("Profile read warning (using claims fallback):", profileErr);
          }

          if (isAdmin) {
            // Authorized Altraware Core Team / Center Owner — full production manager
            setIsDemo(false);
            setIsGoogleEvaluator(false);
            const userRole = (await getUserRole(firebaseUser)) || "manager";
            setRole(userRole);
            try {
              setSessionCookie(userRole);
            } catch {
              // ignore server-side cookie errors
            }
            clearDemoStorage();

            await syncUserProfile(firebaseUser.uid, {
              email: userEmail,
              name: firebaseUser.displayName || userEmail.split("@")[0],
              role: userRole,
              photoURL: firebaseUser.photoURL || "",
            }).catch((err) => console.warn("Profile sync warning:", err));

            try {
              const profileData = await getUserProfile(firebaseUser.uid);
              setProfile(profileData);
            } catch (profileErr) {
              console.warn("Profile re-read warning:", profileErr);
            }
          } else if (
            existingProfile &&
            existingProfile.isActive &&
            existingProfile.role &&
            existingProfile.role !== "viewer"
          ) {
            // Recognized center staff member with active role assigned by manager
            setIsDemo(false);
            setIsGoogleEvaluator(false);
            setRole(existingProfile.role);
            try {
              setSessionCookie(existingProfile.role);
            } catch {
              // ignore server-side cookie errors
            }
            clearDemoStorage();
            setProfile(existingProfile);
          } else if (existingProfile && existingProfile.role === "viewer") {
            // Explicit viewer account created by manager — real login,
            // same read-only permissions as demo but with a real session.
            setIsDemo(false);
            setIsGoogleEvaluator(false);
            setRole("viewer");
            try {
              setSessionCookie("viewer");
            } catch {
              // ignore server-side cookie errors
            }
            clearDemoStorage();
            setProfile(existingProfile);
          } else if (!existingProfile) {
            // No Firestore profile (new user OR transient read failure).
            // If the token carries a real staff claim, honor it as a
            // production login instead of forcing evaluator demo.
            const claimRole = await getUserRole(firebaseUser);
            if (
              claimRole &&
              (claimRole === "manager" ||
                claimRole === "social_worker" ||
                claimRole === "assistant")
            ) {
              setIsDemo(false);
              setIsGoogleEvaluator(false);
              setRole(claimRole);
              try {
                setSessionCookie(claimRole);
              } catch {
                // ignore server-side cookie errors
              }
              clearDemoStorage();
              setProfile({
                uid: firebaseUser.uid,
                email: userEmail,
                name:
                  firebaseUser.displayName ||
                  userEmail.split("@")[0] ||
                  "Staff Member",
                role: claimRole,
                photoURL: firebaseUser.photoURL || "",
                isActive: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              } as unknown as UserProfile);
            } else {
              // External user / Google evaluator entering the platform
              // Safely assign Demo & Promo Showcase Mode!
              const chosenRole = storedRole || "viewer";
              setIsDemo(true);
              setIsGoogleEvaluator(true);
              setRole(chosenRole);
              try {
                setSessionCookie(chosenRole);
              } catch {
                // ignore server-side cookie errors
              }

              if (typeof window !== "undefined") {
                try {
                  localStorage.setItem(DEMO_STORAGE_KEY, "true");
                  localStorage.setItem(DEMO_ROLE_KEY, chosenRole);
                  localStorage.setItem(DEMO_USER_TYPE_KEY, "google_evaluator");
                } catch {
                  // ignore storage errors
                }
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
          } else {
            // External user / Google evaluator entering the platform
            // Safely assign Demo & Promo Showcase Mode!
            const chosenRole = storedRole || "viewer";
            setIsDemo(true);
            setIsGoogleEvaluator(true);
            setRole(chosenRole);
            try {
              setSessionCookie(chosenRole);
            } catch {
              // ignore server-side cookie errors
            }

            if (typeof window !== "undefined") {
              try {
                localStorage.setItem(DEMO_STORAGE_KEY, "true");
                localStorage.setItem(DEMO_ROLE_KEY, chosenRole);
                localStorage.setItem(DEMO_USER_TYPE_KEY, "google_evaluator");
              } catch {
                // ignore storage errors
              }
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
          // Fallback to safe demo viewer (never lock the user on a spinner)
          setIsDemo(true);
          setIsGoogleEvaluator(true);
          setRole("viewer");
          try {
            setSessionCookie("viewer");
          } catch {
            // ignore server-side cookie errors
          }
          setProfile((prev) =>
            prev
              ? prev
              : ({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email || "",
                  name:
                    firebaseUser.displayName ||
                    (firebaseUser.email || "").split("@")[0] ||
                    "Evaluator",
                  role: "viewer",
                  photoURL: firebaseUser.photoURL || "",
                  isActive: true,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                } as unknown as UserProfile)
          );
        }
      } else {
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
          try {
            clearSessionCookie();
          } catch {
            // ignore server-side cookie errors
          }
          clearDemoStorage();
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
