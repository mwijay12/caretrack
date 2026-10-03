"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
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

export default function Sidebar() {
  const pathname = usePathname();
  const { role, isManager, isSocialWorker, profile } = useAuthContext();
  const { settings } = useCenterSettings();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("caretrack_sidebar_collapsed");
    if (stored !== null) {
      setCollapsed(stored === "true");
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("caretrack_sidebar_collapsed", String(next));
      return next;
    });
  };

  const visibleNavItems = resolveVisibleNavItems(
    role,
    settings?.sidebarSettings
  );

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col h-screen sticky top-0 z-40 bg-brand-900 text-white shrink-0 transition-all duration-300 ease-in-out border-r border-brand-800",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header & Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-brand-800">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 shadow-sm transition-transform hover:scale-105 overflow-hidden p-0.5 border border-white/20">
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
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-base font-bold tracking-tight whitespace-nowrap opacity-100 transition-opacity duration-200 text-white">
                {APP_NAME}
              </span>
              <span className="text-[10px] text-brand-300 truncate -mt-0.5" title={settings?.centerName || "Children's Center"}>
                {settings?.centerName ? (settings.centerName.length > 24 ? settings.centerName.slice(0, 22) + '…' : settings.centerName) : "Children's Center"}
              </span>
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button
          onClick={toggleCollapse}
          className="p-1.5 rounded-md text-brand-300 hover:text-white hover:bg-brand-800 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-400"
          title={collapsed ? t("nav_expand_sidebar", "Expand Sidebar") : t("nav_collapse_sidebar", "Collapse Sidebar")}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Role label banner (expanded only) */}
      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-brand-800/80 bg-brand-950/40">
          <p className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">
            {isManager
              ? t("nav_portal_manager", "Manager Portal")
              : isSocialWorker
              ? t("nav_portal_social_worker", "Social Worker Portal")
              : t("nav_portal_assistant", "Assistant Portal")}
          </p>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {visibleNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== ROUTES.DASHBOARD &&
              pathname.startsWith(item.href + "/"));

          const translatedLabel = t(
            NAV_TRANSLATION_KEYS[item.id] || item.label,
            item.label
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? translatedLabel : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative",
                isActive
                  ? "bg-brand-600 text-white shadow-md shadow-brand-900/50"
                  : "text-brand-300 hover:bg-brand-800 hover:text-white"
              )}
            >
              <item.icon
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110",
                  isActive ? "text-white" : "text-brand-400 group-hover:text-white"
                )}
              />

              {!collapsed && (
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <span className="truncate">{translatedLabel}</span>
                  {item.badgeText && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-700/80 text-brand-200 border border-brand-600 truncate ml-1.5">
                      {item.badgeText}
                    </span>
                  )}
                </div>
              )}

              {/* Active Indicator dot */}
              {isActive && !collapsed && !item.badgeText && (
                <div className="w-1.5 h-1.5 rounded-full bg-brand-300 shrink-0" />
              )}

              {/* Floating tooltip on hover when collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 text-white text-xs font-semibold rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                  {translatedLabel}
                  {item.badgeText ? ` (${item.badgeText})` : ""}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User profile footer */}
      <div className="p-3 border-t border-brand-800">
        <div
          className={cn(
            "flex items-center rounded-lg bg-brand-800/80 p-2 transition-all duration-200",
            collapsed ? "justify-center" : "gap-3"
          )}
        >
          <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center font-bold text-xs text-white uppercase shrink-0 shadow-inner">
            {profile?.name ? profile.name.slice(0, 2) : "CT"}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold truncate text-white">
                {profile?.name || "CareTrack User"}
              </span>
              <span className="text-[10px] text-brand-300 truncate">
                {profile?.email || "user@carecentre.org"}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
