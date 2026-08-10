import { UserRole } from "@/types";

// ─── Permission keys ───────────────────────────────────────────────────────────

export type Permission =
  // Children
  | "children:view"
  | "children:add"
  | "children:edit"
  | "children:delete"
  | "children:upload_docs"
  | "children:delete_docs"
  // Staff
  | "staff:view"
  | "staff:add"
  | "staff:edit"
  | "staff:delete"
  // Accounts
  | "accounts:view"
  | "accounts:create"
  | "accounts:deactivate"
  // Reports
  | "reports:view"
  | "reports:fill"
  | "reports:export"
  | "reports:upload_template"
  | "reports:delete_template"
  // Settings
  | "settings:view_own"
  | "settings:edit_center";

// ─── Role permission map ───────────────────────────────────────────────────────

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  manager: [
    // Children — full access
    "children:view",
    "children:add",
    "children:edit",
    "children:delete",
    "children:upload_docs",
    "children:delete_docs",
    // Staff — full access
    "staff:view",
    "staff:add",
    "staff:edit",
    "staff:delete",
    // Accounts — full access
    "accounts:view",
    "accounts:create",
    "accounts:deactivate",
    // Reports — full access
    "reports:view",
    "reports:fill",
    "reports:export",
    "reports:upload_template",
    "reports:delete_template",
    // Settings — full access
    "settings:view_own",
    "settings:edit_center",
  ],
  social_worker: [
    // Children — view, add, edit, upload_docs (no delete)
    "children:view",
    "children:add",
    "children:edit",
    "children:upload_docs",
    // Staff — read only
    "staff:view",
    // Reports — fill and export
    "reports:view",
    "reports:fill",
    "reports:export",
    // Settings — own profile only
    "settings:view_own",
  ],
  assistant: [
    // Children — read only
    "children:view",
    // Staff — read only
    "staff:view",
    // Reports — fill and export only
    "reports:view",
    "reports:fill",
    "reports:export",
    // Settings — own profile only
    "settings:view_own",
  ],
};

// ─── Permission checker ────────────────────────────────────────────────────────

export function hasPermission(
  role: UserRole | null | undefined,
  permission: Permission
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

// ─── Get all permissions for a role ───────────────────────────────────────────

export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

// ─── Manager-only routes (used in middleware) ──────────────────────────────────

export const MANAGER_ONLY_ROUTES = [
  "/dashboard/accounts",
  "/dashboard/staff/new",
];

// ─── Public routes (no auth needed) ───────────────────────────────────────────

export const PUBLIC_ROUTES = ["/login"];

// ─── Auth-required routes ──────────────────────────────────────────────────────

export const AUTH_ROUTES = ["/dashboard"];
