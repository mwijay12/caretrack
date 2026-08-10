import Cookies from "js-cookie";

const SESSION_COOKIE = "caretrack-session";
const ROLE_COOKIE = "caretrack-role";
const COOKIE_EXPIRES = 7; // days

export function setSessionCookie(role?: string): void {
  Cookies.set(SESSION_COOKIE, "true", {
    expires: COOKIE_EXPIRES,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  // Set role cookie for middleware role checks
  if (role) {
    Cookies.set(ROLE_COOKIE, role, {
      expires: COOKIE_EXPIRES,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
  }
}

export function clearSessionCookie(): void {
  Cookies.remove(SESSION_COOKIE);
  Cookies.remove(ROLE_COOKIE);
}

export function hasSessionCookie(): boolean {
  return !!Cookies.get(SESSION_COOKIE);
}

export function getStoredRole(): string | undefined {
  return Cookies.get(ROLE_COOKIE);
}
