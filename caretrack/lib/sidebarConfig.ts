import {
  LayoutDashboard,
  Users,
  UserCircle,
  FileText,
  Settings,
  ShieldCheck,
  History,
  Download,
  RefreshCw,
  Target,
  Heart,
  Package,
  Presentation,
  HeartHandshake,
  Home,
  Printer,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { UserRole, SidebarSettings, SidebarModuleSetting } from "@/types";

export interface NavModuleDefinition {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  category: "core" | "case_management" | "operations" | "reports_admin";
  defaultEnabled: boolean;
  defaultAllowedRoles: UserRole[];
  isPermanent?: boolean; // Core items like Dashboard or Settings cannot be accidentally removed
  description: string;
  defaultBadge?: string;
}

export const ALL_NAV_MODULES: NavModuleDefinition[] = [
  // ── Core Modules ──
  {
    id: "dashboard",
    label: "Dashboard",
    href: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    category: "core",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    isPermanent: true,
    description: "Executive KPIs, real-time statistics, and quick action shortcuts.",
  },
  {
    id: "children",
    label: "Children",
    href: ROUTES.CHILDREN,
    icon: Users,
    category: "core",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    isPermanent: true,
    description: "Child registry, admissions, developmental profiles, and life stories.",
  },
  {
    id: "staff",
    label: "Staff & Contracts",
    href: ROUTES.STAFF,
    icon: UserCircle,
    category: "core",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    description: "Employee registry, house mothers, volunteers, and duty station assignments.",
  },
  {
    id: "settings",
    label: "Settings",
    href: ROUTES.SETTINGS,
    icon: Settings,
    category: "core",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    isPermanent: true,
    description: "Center profile, branding, sidebar customization, and demo tools.",
  },

  // ── Child Welfare & Case Management ──
  {
    id: "care_plans",
    label: "Care Plans",
    href: ROUTES.CARE_PLANS,
    icon: Target,
    category: "case_management",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker"],
    description: "Individualized growth, academic milestones, and multi-domain interventions.",
  },
  {
    id: "healthcare",
    label: "Healthcare & Clinic",
    href: ROUTES.HEALTHCARE,
    icon: Heart,
    category: "case_management",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    description: "Pediatric clinical logs, vaccinations, vitals, prescriptions, and asthma tracking.",
  },
  {
    id: "social_work",
    label: "Social Work & Visitors",
    href: ROUTES.SOCIAL_WORK,
    icon: HeartHandshake,
    category: "case_management",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker"],
    description: "Supervised family visits, social media consent, and safeguarding reviews.",
  },
  {
    id: "field_work",
    label: "Field Work",
    href: ROUTES.FIELD_WORK,
    icon: Home,
    category: "case_management",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    description: "Periodic community visits, family tracing, and foster home assessments.",
    defaultBadge: "Seasonal Outreach",
  },

  // ── Operations & Inventory ──
  {
    id: "stock",
    label: "Consumables Stock",
    href: ROUTES.STOCK,
    icon: Package,
    category: "operations",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "assistant", "social_worker"],
    description: "Pantry inventory (Rice, Flour, Oil, Chumvi), infant diapers, and donation matching.",
  },
  {
    id: "sync",
    label: "Sync Status",
    href: ROUTES.SYNC,
    icon: RefreshCw,
    category: "operations",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker", "assistant"],
    description: "Offline queue status and connectivity management for remote casework.",
  },

  // ── Analytics, Reporting & Administration ──
  {
    id: "analytics",
    label: "Presentation Analytics",
    href: ROUTES.ANALYTICS,
    icon: Presentation,
    category: "reports_admin",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker"],
    description: "Visual charts, age distribution, gender breakdown, and board slides.",
  },
  {
    id: "reports",
    label: "Reports",
    href: ROUTES.REPORTS,
    icon: FileText,
    category: "reports_admin",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager", "social_worker"],
    description: "Statutory government reports, PDF report designer, case summaries, and exports.",
  },
  {
    id: "accounts",
    label: "Accounts",
    href: ROUTES.ACCOUNTS,
    icon: ShieldCheck,
    category: "reports_admin",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager"],
    description: "User authentication credentials, roles, and access management.",
  },
  {
    id: "audit",
    label: "Audit Log",
    href: ROUTES.AUDIT,
    icon: History,
    category: "reports_admin",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager"],
    description: "Complete chronological compliance audit trail across all system activities.",
  },
  {
    id: "export",
    label: "Export Data",
    href: ROUTES.EXPORT,
    icon: Download,
    category: "reports_admin",
    defaultEnabled: true,
    defaultAllowedRoles: ["manager"],
    description: "Excel and CSV bulk data backup and database export.",
  },
];

export const DEFAULT_SIDEBAR_SETTINGS: SidebarSettings = {
  preset: "all",
  modules: ALL_NAV_MODULES.reduce((acc, mod) => {
    acc[mod.id] = {
      enabled: mod.defaultEnabled,
      allowedRoles: mod.defaultAllowedRoles,
      badgeText: mod.defaultBadge || "",
    };
    return acc;
  }, {} as Record<string, SidebarModuleSetting>),
};

/**
 * Resolves which navigation items are visible for a given user role and center settings.
 */
export function resolveVisibleNavItems(
  userRole: UserRole | null | undefined,
  settings: SidebarSettings | null | undefined
): Array<NavModuleDefinition & { badgeText?: string }> {
  const currentRole: UserRole = userRole || "assistant";

  // Guest preview: fixed safe set — never show accounts, audit, export,
  // settings writes, or sync internals, regardless of stored settings.
  if (currentRole === "viewer") {
    const VIEWER_SAFE = new Set([
      "dashboard",
      "children",
      "staff",
      "healthcare",
      "care_plans",
      "social_work",
      "field_work",
      "stock",
      "analytics",
      "reports",
    ]);
    return ALL_NAV_MODULES.filter((mod) => VIEWER_SAFE.has(mod.id)).map(
      (mod) => ({
        ...mod,
        badgeText: mod.defaultBadge,
      })
    );
  }

  const modulesMap = settings?.modules || DEFAULT_SIDEBAR_SETTINGS.modules || {};

  return ALL_NAV_MODULES.filter((mod) => {
    // If it's permanent (e.g. Dashboard or Settings), always show if role is allowed
    const modSetting = modulesMap[mod.id];
    if (!modSetting) {
      return mod.defaultAllowedRoles.includes(currentRole);
    }

    if (!modSetting.enabled && !mod.isPermanent) {
      return false;
    }

    const allowedRoles = modSetting.allowedRoles || mod.defaultAllowedRoles;
    return allowedRoles.includes(currentRole);
  }).map((mod) => {
    const modSetting = modulesMap[mod.id];
    return {
      ...mod,
      badgeText: modSetting?.badgeText || mod.defaultBadge,
    };
  });
}
