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
  // Care Plans
  | "careplans:view"
  | "careplans:create"
  | "careplans:edit"
  | "careplans:delete"
  // Healthcare
  | "healthcare:view"
  | "healthcare:edit"
  // Social Work & Visitors
  | "social_work:view"
  | "social_work:manage"
  // Stock / Consumables
  | "stock:view"
  | "stock:manage"
  | "stock:transact"
  // Analytics
  | "analytics:view"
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
    // Care Plans — full access
    "careplans:view",
    "careplans:create",
    "careplans:edit",
    "careplans:delete",
    // Healthcare — full access
    "healthcare:view",
    "healthcare:edit",
    // Social Work — full access
    "social_work:view",
    "social_work:manage",
    // Stock — full access
    "stock:view",
    "stock:manage",
    "stock:transact",
    // Analytics — full access
    "analytics:view",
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
    // Care Plans — full create & edit
    "careplans:view",
    "careplans:create",
    "careplans:edit",
    "careplans:delete",
    // Healthcare — full view & edit
    "healthcare:view",
    "healthcare:edit",
    // Social Work — full casework & visitor management
    "social_work:view",
    "social_work:manage",
    // Stock — view & log transactions (usage / requisition)
    "stock:view",
    "stock:transact",
    // Analytics — view
    "analytics:view",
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
    // Children — read only, upload docs
    "children:view",
    "children:upload_docs",
    // Care Plans & Healthcare — view
    "careplans:view",
    "healthcare:view",
    "social_work:view",
    // Stock — read only
    "stock:view",
    "stock:transact",
    // Analytics — read only
    "analytics:view",
    // Staff — read only
    "staff:view",
    // Reports — fill only
    "reports:view",
    "reports:fill",
    // Settings — own profile only
    "settings:view_own",
  ],
  // Guest preview — read-only, no writes, no exports, no account management
  viewer: [
    "children:view",
    "careplans:view",
    "healthcare:view",
    "social_work:view",
    "stock:view",
    "analytics:view",
    "staff:view",
    "reports:view",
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
  "/dashboard/audit",
  "/dashboard/reports/pdf-builder",
  "/onboarding",
];

// ─── Routes blocked for guest preview (viewer role) ───────────────────────────
// Guests can preview dashboards, lists and charts, but must never reach
// account management, settings writes, audit trails, onboarding writes,
// or create/export flows.
export const VIEWER_BLOCKED_ROUTES = [
  "/dashboard/accounts",
  "/dashboard/staff/new",
  "/dashboard/children/new",
  "/dashboard/settings",
  "/dashboard/audit",
  "/dashboard/sync",
  "/dashboard/export",
  "/dashboard/reports/pdf-builder",
  "/onboarding",
];

// ─── Public routes (no auth needed) ───────────────────────────────────────────

export const PUBLIC_ROUTES = ["/", "/landing", "/login", "/preview"];

// ─── Auth-required routes ──────────────────────────────────────────────────────

export const AUTH_ROUTES = ["/dashboard"];
