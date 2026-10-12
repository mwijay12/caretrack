"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuthContext } from "@/context/AuthContext";
import { signIn, signInWithGoogle } from "@/lib/firebase/auth";
import { setSessionCookie } from "@/lib/cookies";
import { APP_NAME, ROUTES } from "@/constants";
import { DEMO_ENABLED } from "@/lib/demo/config";
import { cn } from "@/lib/utils";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// ─── Inner Content ─────────────────────────────────────────────────────────────

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading, enterDemoMode } = useAuthContext();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showGuestHint, setShowGuestHint] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const redirectTo = searchParams.get("redirect") || ROUTES.DASHBOARD;

  // ── Redirect if already logged in ──────────────────────────────
  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, loading, router, redirectTo]);

  // ── Form Setup ─────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Resolve the safest cookie role for middleware BEFORE AuthContext
  // finishes classifying (admin → claim/manager, staff → Firestore role,
  // everyone else → viewer so external Google users land in Demo Mode).
  const resolveEffectiveRole = async (uid: string, email: string | null) => {
    try {
      const [{ getUserRole }, { isAuthorizedProductionAdmin }, { getUserProfile }] =
        await Promise.all([
          import("@/lib/firebase/auth"),
          import("@/lib/demo/config"),
          import("@/lib/firebase/firestore"),
        ]);
      if (isAuthorizedProductionAdmin(email)) {
        // Need a Firebase User object for claims — fetch lazily.
        const { auth } = await import("@/lib/firebase/config");
        const claimRole = auth.currentUser ? await getUserRole(auth.currentUser) : null;
        return claimRole || "manager";
      }
      try {
        const profile = await getUserProfile(uid);
        if (profile && profile.isActive && profile.role) return profile.role;
      } catch {
        // Firestore denied/offline — fall through to claims/viewer
      }
      if (email) {
        const { auth } = await import("@/lib/firebase/config");
        if (auth.currentUser) {
          const claimRole = await getUserRole(auth.currentUser);
          if (claimRole) return claimRole;
        }
      }
      return "viewer";
    } catch {
      return "viewer";
    }
  };

  // ── Submit Handler ─────────────────────────────────────────────
  // Email + password works ONLY for accounts a manager already created.
  // A random/guest email will always fail here — guests should use the
  // Guest Preview button or Google sign-in instead (see hint below).
  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true);
    setAuthError(null);
    setShowGuestHint(false);

    try {
      const { user, error, code } = await signIn(data.email, data.password);

      if (error || !user) {
        const { isCredentialError } = await import("@/lib/firebase/auth");
        if (isCredentialError(code)) {
          setAuthError(
            "Hakuna akaunti yenye email hii (au password si sahihi). Kama wewe ni mgeni, tumia Guest Preview hapo chini au Ingia na Google."
          );
          setShowGuestHint(true);
        } else {
          console.error("[Login] email sign-in error code:", code);
          setAuthError(error || "Login failed. Please try again.");
        }
        setIsSubmitting(false);
        return;
      }

      const effectiveRole = await resolveEffectiveRole(user.uid, user.email);

      // Set session + role cookies for middleware
      setSessionCookie(effectiveRole);

      // Redirect to dashboard or originally requested page
      // (AuthContext re-classifies on arrival and corrects the cookie.)
      router.replace(redirectTo);
    } catch {
      setAuthError("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  // ── Google Sign In Handler ──────────────────────────────────────
  // External Google accounts safely land in Demo & Promo Showcase Mode
  // (viewer) via AuthContext; staff/admins get their production role.
  const handleGoogleSignIn = async () => {
    setIsGoogleSubmitting(true);
    setAuthError(null);
    setShowGuestHint(false);

    try {
      const { user, error, code } = await signInWithGoogle();

      if (error || !user) {
        console.error("[Login] Google sign-in error code:", code);
        setAuthError(error || "Google sign in failed. Please try again.");
        setIsGoogleSubmitting(false);
        return;
      }

      const effectiveRole = await resolveEffectiveRole(user.uid, user.email);
      setSessionCookie(effectiveRole);
      router.replace(redirectTo);
    } catch {
      setAuthError("An unexpected error occurred during Google sign in.");
      setIsGoogleSubmitting(false);
    }
  };

  const handleGuestPreview = () => {
    try {
      enterDemoMode("viewer");
      router.replace(redirectTo);
    } catch {
      setAuthError("Could not start Guest Preview. Please reload and try again.");
    }
  };

  // ── Show loading while checking auth state ─────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-900">
        <div className="w-8 h-8 rounded-full border-2 border-brand-400 border-t-white animate-spin" />
      </div>
    );
  }

  // ── Login UI ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-900 flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-800 rounded-full -translate-y-32 translate-x-32 opacity-50" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-800 rounded-full translate-y-48 -translate-x-48 opacity-30" />

        {/* Content */}
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-6 shadow-xl">
            <ShieldCheck className="w-11 h-11 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">{APP_NAME}</h1>
          <p className="text-brand-300 text-lg leading-relaxed max-w-sm">
            Children&apos;s Home Center Management System
          </p>

          {/* Feature list */}
          <div className="mt-10 space-y-3 text-left">
            {[
              "Manage children profiles securely",
              "Track staff and assignments",
              "Generate professional reports",
              "Role-based access control",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center shrink-0">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span className="text-brand-200 text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gray-50 min-h-screen lg:min-h-0">
        {/* Mobile logo */}
        <div className="flex items-center gap-3 mb-8 lg:hidden">
          <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-brand-900">{APP_NAME}</span>
        </div>

        <Card className="w-full max-w-md shadow-lg border-0">
          <CardHeader className="pb-4 pt-8 px-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-gray-900">
                Welcome back
              </h2>
              <p className="text-sm text-muted-foreground">
                Sign in to your CareTrack account
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Global Auth Error */}
              {authError && (
                <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-red-700">{authError}</p>
                    {showGuestHint && (
                      <p className="text-xs text-red-600 mt-1.5 leading-relaxed">
                        Uko hapa kama mgeni? Bonyeza{" "}
                        <span className="font-semibold">
                          ✨ Jaribu Mfumo Bila Akaunti
                        </span>{" "}
                        hapo chini kuingia mara moja bila kujisajili — au
                        tumia kitufe cha Google.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={isSubmitting || isGoogleSubmitting}
                  className={cn(
                    "h-11",
                    errors.email &&
                      "border-red-400 focus-visible:ring-red-400"
                  )}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={isSubmitting || isGoogleSubmitting}
                    className={cn(
                      "h-11 pr-11",
                      errors.password &&
                        "border-red-400 focus-visible:ring-red-400"
                    )}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting || isGoogleSubmitting}
                className="w-full h-11 bg-brand-600 hover:bg-brand-700 text-white font-semibold mt-2"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-brand-300 border-t-white animate-spin" />
                    Signing in...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </div>
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground font-medium">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Google Sign In Button */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting || isGoogleSubmitting}
              className="w-full h-11 font-medium border-slate-300 hover:bg-slate-50 flex items-center justify-center gap-3 transition-colors text-slate-800"
            >
              {isGoogleSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-slate-700 animate-spin" />
                  Inaingia na Google...
                </span>
              ) : (
                <>
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Ingia na Google (Instant Evaluation)</span>
                </>
              )}
            </Button>
            <p className="text-[11px] text-center text-slate-500 mt-1.5">
              Akaunti za nje huingia salama katika Demo & Promo Mode bila kuathiri data za uzalishaji.
            </p>

            {/* Instant Demo / Live Preview Mode — read-only guest preview */}
            {DEMO_ENABLED && (
              <div className="mt-4 pt-4 border-t border-dashed border-slate-200">
                <Button
                  type="button"
                  onClick={handleGuestPreview}
                  disabled={isSubmitting || isGoogleSubmitting}
                  className="w-full h-11 font-semibold bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <span>✨ Jaribu Mfumo Bila Akaunti (Guest Preview)</span>
                </Button>
                <p className="text-[11px] text-center text-slate-500 mt-1.5">
                  Tazama sampuli za mfumo mara moja kama mgeni bila kujisajili.
                </p>
              </div>
            )}

            {/* Footer note */}
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-center text-muted-foreground">
                Don&apos;t have an account? Contact your center manager
                {DEMO_ENABLED ? " or use Guest Preview above." : "."}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Bottom credit */}
        <p className="mt-6 text-xs text-gray-400">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-brand-900">
          <div className="w-8 h-8 rounded-full border-2 border-brand-400 border-t-white animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
