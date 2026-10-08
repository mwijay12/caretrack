export const APP_NAME = "CareTrack";
export const APP_DESCRIPTION = "Children's Home Center Management System";

export const ROLES = {
  MANAGER: "manager",
  SOCIAL_WORKER: "social_worker",
  ASSISTANT: "assistant",
  VIEWER: "viewer",
} as const;

export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  ANALYTICS: "/dashboard/analytics",
  CHILDREN: "/dashboard/children",
  CARE_PLANS: "/dashboard/care-plans",
  HEALTHCARE: "/dashboard/healthcare",
  SOCIAL_WORK: "/dashboard/social-work",
  FIELD_WORK: "/dashboard/field-work",
  STOCK: "/dashboard/stock",
  STAFF: "/dashboard/staff",
  ACCOUNTS: "/dashboard/accounts",
  REPORTS: "/dashboard/reports",
  SETTINGS: "/dashboard/settings",
  SEARCH: "/dashboard/search",
  AUDIT: "/dashboard/audit",
  EXPORT: "/dashboard/export",
  SYNC: "/dashboard/sync",
  PDF_BUILDER: "/dashboard/reports/pdf-builder",
} as const;

export const SYNC_HISTORY_KEY = "caretrack_sync_history";
export const MAX_SYNC_HISTORY = 10;
export const COMPLETED_OP_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const LAST_EXPORT_KEYS = {
  children: "caretrack_last_export_children",
  staff: "caretrack_last_export_staff",
  reports: "caretrack_last_export_reports",
} as const;

export type ExportType = "children" | "staff" | "reports";
export type ExportFormat = "csv" | "xlsx" | "doc";

export const COLLECTIONS = {
  USERS: "users",
  CHILDREN: "children",
  STAFF: "staff",
  REPORTS: "reports",
  TEMPLATES: "reportTemplates",
  GENERATED_REPORTS: "generatedReports",
  SETTINGS: "settings",
  CARE_PLANS: "carePlans",
  INVENTORY: "inventory",
  INVENTORY_TRANSACTIONS: "inventoryTransactions",
  HEALTH_RECORDS: "healthRecords",
  HEALTH_PROFILES: "healthProfiles",
  SOCIAL_VISITORS: "socialVisitors",
  SOCIAL_AFFAIRS: "socialAffairs",
  INFANT_DEVELOPMENT: "infantDevelopment",
  HOME_VISITS: "homeVisits",
  DONATION_PLEDGES: "donationPledges",
  CHILD_TIMELINE: "timeline",
  CHILD_EDUCATION: "education",
  CHILD_AI_SUMMARIES: "aiSummaries",
  OFFLINE_QUEUE: "offlineQueue",
  NOTIFICATIONS: "notifications",
  ONBOARDING_STATE: "onboardingState",
  AUDIT_LOGS: "auditLogs",
  AI_LOGS: "aiLogs",
} as const;

export const AUDIT_PAGE_SIZE = 20;
export const AUDIT_RETENTION_DAYS = 90;

export const AI_SUMMARY_CONFIG = {
  MAX_HISTORY: 10,
  MAX_TIMELINE_EVENTS: 10,
} as const;

export const SETTINGS_DOC_ID = "center";

export const STORAGE_PATHS = {
  CHILDREN_PHOTOS: "children/photos",
  CHILDREN_DOCS: "children/documents",
  STAFF_PHOTOS: "staff/photos",
  REPORT_TEMPLATES: "reports/templates",
  GENERATED_REPORTS: "reports/generated",
  SETTINGS_LOGO: "settings/logo",
} as const;

export const SEARCH_CONFIG = {
  DEBOUNCE_MS: 300,
  CACHE_TTL_MS: 60_000,
  MAX_PALETTE_RESULTS: 5,
  MAX_RECENT_SEARCHES: 5,
  RESULTS_PER_PAGE: 10,
} as const;

export const RECENT_SEARCHES_KEY = "caretrack_recent_searches";

export const EVENT_TYPE_CONFIG = {
  admission: {
    label: "Admission",
    emoji: "🏠",
    color: "blue",
    bgColor: "bg-blue-100",
    textColor: "text-blue-700",
    borderColor: "border-blue-300",
    dotColor: "bg-blue-500",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  discharge: {
    label: "Discharge",
    emoji: "🚪",
    color: "red",
    bgColor: "bg-red-100",
    textColor: "text-red-700",
    borderColor: "border-red-300",
    dotColor: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  transfer: {
    label: "Transfer",
    emoji: "🔄",
    color: "purple",
    bgColor: "bg-purple-100",
    textColor: "text-purple-700",
    borderColor: "border-purple-300",
    dotColor: "bg-purple-500",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  medical: {
    label: "Medical",
    emoji: "🏥",
    color: "green",
    bgColor: "bg-emerald-100",
    textColor: "text-emerald-700",
    borderColor: "border-emerald-300",
    dotColor: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  education: {
    label: "Education",
    emoji: "📚",
    color: "amber",
    bgColor: "bg-amber-100",
    textColor: "text-amber-700",
    borderColor: "border-amber-300",
    dotColor: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  legal: {
    label: "Legal",
    emoji: "📄",
    color: "teal",
    bgColor: "bg-teal-100",
    textColor: "text-teal-700",
    borderColor: "border-teal-300",
    dotColor: "bg-teal-500",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  note: {
    label: "Note",
    emoji: "📝",
    color: "gray",
    bgColor: "bg-gray-100",
    textColor: "text-gray-700",
    borderColor: "border-gray-300",
    dotColor: "bg-gray-400",
    badgeClass: "bg-gray-100 text-gray-600 border-gray-200",
  },
  status_change: {
    label: "Status Change",
    emoji: "🔔",
    color: "orange",
    bgColor: "bg-orange-100",
    textColor: "text-orange-700",
    borderColor: "border-orange-300",
    dotColor: "bg-orange-500",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
} as const;
