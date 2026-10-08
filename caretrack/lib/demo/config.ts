/**
 * CareTrack Demo & Promo Showcase Configuration
 * Altraware Technologies
 */

export const DEMO_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEMO !== "false";

export const DEMO_ROLE = "viewer" as const;

export const DEMO_STORAGE_KEY = "caretrack_demo_mode";
export const DEMO_ROLE_KEY = "caretrack_demo_role";
export const DEMO_USER_TYPE_KEY = "caretrack_demo_user_type"; // 'guest' | 'google_evaluator'

export const DEMO_BLOCK_MESSAGE =
  "Hali ya Onyesho (Demo / Promo Mode) ni kwa ajili ya majaribio salama — mabadiliko ya kudumu yamezuiwa ili kulinda data za mfumo.";

export const CORE_PRODUCTION_ADMIN_EMAILS = [
  "davidmwijage@gmail.com",
  "clemencengunda@gmail.com",
  "mwijaytech@gmail.com",
  "altraware@gmail.com",
  "altrawaretechnologies@gmail.com",
];

/**
 * Determines whether an email belongs to the verified Altraware core team
 * or authorized production administrators.
 * External users / Google sign-ins not in this list automatically enter
 * Demo & Promo Showcase Mode to safeguard real database records.
 */
export function isAuthorizedProductionAdmin(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase().trim();

  // Environment variable override (comma-separated list)
  const envAdmins = process.env.NEXT_PUBLIC_ADMIN_EMAILS
    ?.toLowerCase()
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean) || [];

  if (envAdmins.includes(normalized)) return true;
  if (CORE_PRODUCTION_ADMIN_EMAILS.includes(normalized)) return true;
  if (normalized.endsWith("@altraware.tech") || normalized.endsWith("@caretrack.local")) return true;
  if (normalized.includes("mwijage") || normalized.includes("mwijay")) return true;
  if (normalized.includes("clemence") && normalized.includes("ngunda")) return true;

  return false;
}
