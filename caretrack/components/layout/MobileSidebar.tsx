"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Layers,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { APP_NAME, ROUTES } from "@/constants";
import { useAuthContext } from "@/context/AuthContext";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useLanguage } from "@/context/LanguageContext";
import { resolveVisibleNavItems } from "@/lib/sidebarConfig";

const NAV_TRANSLATION_KEYS: Record<string, string> = {
  dashboard: "nav_dashboard",
  children: "nav_children",
  staff: "nav_staff",
  care_plans: "nav_care_plans",
  healthcare: "nav_healthcare",
  social_work: "nav_social_work",
  field_work: "nav_field_work",
  stock: "nav_stock",
  sync: "nav_sync",
  analytics: "nav_analytics",
  reports: "nav_reports",
  accounts: "nav_accounts",
  audit: "nav_audit",
  export: "nav_export",
  settings: "nav_settings",
};

interface MobileSidebarProps {
  open: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
}

// Routes accessible directly on the mobile bottom floating pill bar
const BOTTOM_NAV_HREFS: Set<string> = new Set([
  ROUTES.DASHBOARD,
  ROUTES.CHILDREN,
  ROUTES.REPORTS,
  ROUTES.ANALYTICS,
  ROUTES.SETTINGS,
]);

export default function MobileSidebar({
  open,
  onClose,
  onOpenChange,
}: MobileSidebarProps) {
  const pathname = usePathname();
  const { role, isManager, isSocialWorker, isDemo, profile } = useAuthContext();
  const { settings } = useCenterSettings();
  const { t } = useLanguage();

  const handleOpenChange = (isOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(isOpen);
    }
    if (!isOpen && onClose) {
      onClose();
    }
  };

  const allVisibleNavItems = resolveVisibleNavItems(
    role,
    settings?.sidebarSettings
  );

  // Smart mobile filter: Only show specialized modules not already in bottom nav
  const mobileDrawerItems = allVisibleNavItems.filter(
    (item) => !BOTTOM_NAV_HREFS.has(item.href)
  );

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="left"
        className="w-72 p-0 bg-brand-900 text-white border-r border-brand-800 flex flex-col [&>button]:text-white [&>button]:hover:text-brand-300"
      >
        {/* Header */}
        <SheetHeader className="px-5 py-4 border-b border-brand-800 text-left">
          <SheetTitle asChild>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 p-0.5 border border-white/20">
                <img
                  src={settings?.logoURL || "/logo1.png"}
                  alt={`${settings?.centerName || "Center"} Logo`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <ShieldCheck className="w-5 h-5 text-white hidden" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-base font-bold text-white leading-tight">
                  {APP_NAME}
                </span>
                <span className="text-[10px] text-brand-300 truncate" title={settings?.centerName || "Children's Center"}>
                  {settings?.centerName || "Children's Center"}
                </span>
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        {/* Role indicator */}
        <div className="px-5 py-2 border-b border-brand-800/80 bg-brand-950/40 flex items-center justify-between">
          <p className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">
            {isDemo
              ? "Guest Preview"
              : isManager
              ? t("nav_portal_manager", "Manager Portal")
              : isSocialWorker
              ? t("nav_portal_social_worker", "Social Worker Portal")
              : t("nav_portal_assistant", "Assistant Portal")}
          </p>
          <span className="text-[9px] text-brand-300 bg-brand-800/60 px-1.5 py-0.5 rounded">
            Specialized Modules
          </span>
        </div>

        {/* Nav Links — Specialized Modules Only */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 flex items-center gap-1.5 text-[10px] font-bold text-brand-400 uppercase tracking-wider">
            <Layers className="w-3 h-3" />
            <span>Operations &amp; Case Management</span>
          </div>

          {mobileDrawerItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== ROUTES.DASHBOARD &&
                pathname.startsWith(item.href + "/"));

            const translatedLabel = t(
              NAV_TRANSLATION_KEYS[item.id] || item.label,
              item.label
            );

            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
                    isActive
                      ? "bg-brand-600 text-white shadow-md shadow-brand-900/50"
                      : "text-brand-300 hover:bg-brand-800 hover:text-white"
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110",
                      isActive
                        ? "text-white"
                        : "text-brand-400 group-hover:text-white"
                    )}
                  />
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">{translatedLabel}</span>
                    {item.badgeText && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-700/80 text-brand-200 border border-brand-600 truncate ml-1.5">
                        {item.badgeText}
                      </span>
                    )}
                  </div>
                  {isActive && !item.badgeText && (
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-300 shrink-0" />
                  )}
                </Link>
              </SheetClose>
            );
          })}
        </nav>

        {/* Profile Footer */}
        <div className="p-4 border-t border-brand-800">
          <div className="flex items-center gap-3 rounded-lg bg-brand-800/80 p-2.5">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center font-bold text-xs text-white uppercase shrink-0 shadow-inner">
              {profile?.name ? profile.name.slice(0, 2) : "CT"}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold truncate text-white">
                {profile?.name || "CareTrack User"}
              </span>
              <span className="text-[10px] text-brand-300 truncate">
                {profile?.email || "user@carecentre.org"}
              </span>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
