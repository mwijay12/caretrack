import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  PUBLIC_ROUTES,
  MANAGER_ONLY_ROUTES,
  VIEWER_BLOCKED_ROUTES,
} from "@/lib/permissions";

// Cookie names
const SESSION_COOKIE = "caretrack-session";
const ROLE_COOKIE = "caretrack-role";

function addSecurityHeaders(response: NextResponse): NextResponse {
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://*.firebaseapp.com https://*.googleapis.com https://apis.google.com https://www.gstatic.com",
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https://firebasestorage.googleapis.com https://storage.googleapis.com https://lh3.googleusercontent.com https://www.gstatic.com https://res.cloudinary.com https://images.unsplash.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' data: blob: https://*.googleapis.com https://*.firebaseio.com https://firebasestorage.googleapis.com https://storage.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com wss://*.firebaseio.com https://*.sentry.io https://*.ingest.sentry.io https://res.cloudinary.com https://api.cloudinary.com https://api.groq.com https://openrouter.ai https://api.cerebras.ai",
    "frame-src 'self' blob: https://*.firebaseapp.com https://*.google.com https://accounts.google.com",
    "object-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  response.headers.set("Content-Security-Policy", cspDirectives.join("; "));
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  response.headers.set("X-XSS-Protection", "1; mode=block");

  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Create base response
  let response = NextResponse.next();

  // Allow static assets and API routes
  const isStaticAsset =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/sw.js") ||
    pathname === "/manifest.json" ||
    pathname === "/favicon.ico";

  if (isStaticAsset) {
    return addSecurityHeaders(response);
  }

  // Allow API routes (they verify their own tokens)
  if (pathname.startsWith("/api")) {
    return addSecurityHeaders(response);
  }

  // Check if route is public
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) =>
      pathname === route || pathname.startsWith(route + "/")
  );

  if (isPublicRoute) {
    // If already logged in, redirect away from login/preview entry points
    const sessionCookie = request.cookies.get(SESSION_COOKIE);
    if (sessionCookie && (pathname === "/login" || pathname === "/preview")) {
      const redirectResp = NextResponse.redirect(
        new URL("/dashboard", request.url)
      );
      return addSecurityHeaders(redirectResp);
    }
    return addSecurityHeaders(response);
  }

  // Check authentication for all other routes
  const sessionCookie = request.cookies.get(SESSION_COOKIE);

  if (!sessionCookie) {
    // Not logged in — redirect to login with return path
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const redirectResp = NextResponse.redirect(loginUrl);
    return addSecurityHeaders(redirectResp);
  }

  // Check manager-only routes
  const isManagerOnlyRoute = MANAGER_ONLY_ROUTES.some(
    (route) =>
      pathname === route || pathname.startsWith(route + "/")
  );

  if (isManagerOnlyRoute) {
    const roleCookie = request.cookies.get(ROLE_COOKIE);
    // Only an explicit manager role may enter. Missing/forged stale
    // cookies, assistants, social workers and demo viewers are denied.
    if (!roleCookie || roleCookie.value !== "manager") {
      const dashboardUrl = new URL("/dashboard", request.url);
      dashboardUrl.searchParams.set("access", "denied");
      const redirectResp = NextResponse.redirect(dashboardUrl);
      return addSecurityHeaders(redirectResp);
    }
  }

  // Guest preview (viewer) may view dashboards but never reach
  // accounts, settings writes, audit, or sync internals.
  const isViewerBlockedRoute = VIEWER_BLOCKED_ROUTES.some(
    (route) =>
      pathname === route || pathname.startsWith(route + "/")
  );

  if (isViewerBlockedRoute) {
    const roleCookie = request.cookies.get(ROLE_COOKIE);
    if (roleCookie && roleCookie.value === "viewer") {
      const dashboardUrl = new URL("/dashboard", request.url);
      dashboardUrl.searchParams.set("access", "denied");
      const redirectResp = NextResponse.redirect(dashboardUrl);
      return addSecurityHeaders(redirectResp);
    }
  }

  return addSecurityHeaders(response);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js).*)",
  ],
};
