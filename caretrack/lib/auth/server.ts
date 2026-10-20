import { isSuperAdminEmail } from "./roles";

type TokenIdentity = {
  role?: string;
  email?: string;
  email_verified?: boolean;
};

function isVerifiedSuperAdmin(decoded: TokenIdentity): boolean {
  return decoded.email_verified === true && isSuperAdminEmail(decoded.email);
}

export function hasManagerAuthority(
  decoded: TokenIdentity | null | undefined
): boolean {
  if (!decoded) return false;
  return decoded.role === "manager" || isVerifiedSuperAdmin(decoded);
}

export function hasStaffAuthority(
  decoded: TokenIdentity | null | undefined
): boolean {
  if (!decoded) return false;
  return (
    decoded.role === "manager" ||
    decoded.role === "social_worker" ||
    decoded.role === "assistant" ||
    isVerifiedSuperAdmin(decoded)
  );
}
