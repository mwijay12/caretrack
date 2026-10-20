import type { UserRole } from "@/types";

/**
 * The only accounts allowed to hold full production authority.
 * Keep this list tiny, explicit and free of fuzzy matching.
 */
export const SUPER_ADMIN_EMAILS = [
  "clemencengunda08@gmail.com",
  "altrawaretechnology@gmail.com",
] as const;

export const CONTACT_EMAIL = "altrawaretechnology@gmail.com";

export function normalizeEmail(email?: string | null): string {
  return (email || "").trim().toLowerCase();
}

export function isSuperAdminEmail(email?: string | null): boolean {
  const normalized = normalizeEmail(email);
  return (
    normalized.length > 0 &&
    (SUPER_ADMIN_EMAILS as readonly string[]).includes(normalized)
  );
}

export function isStaffRole(
  role?: string | null
): role is Exclude<UserRole, "viewer"> {
  return role === "manager" || role === "social_worker" || role === "assistant";
}

export function isKnownRole(role?: string | null): role is UserRole {
  return isStaffRole(role) || role === "viewer";
}

export function demoUpgradeMessage(): string {
  return `Hali ya Onyesho (Demo) ni ya majaribio tu. Ili kutumia CareTrack kikamilifu kwa kituo au taasisi yako, wasiliana na Altraware Technologies kwa ${CONTACT_EMAIL} ili tukutengenezee mfumo unaofaa mahitaji yako.`;
}
