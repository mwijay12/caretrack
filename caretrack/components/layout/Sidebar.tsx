"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCircle,
  FileText,
  Settings,
  ShieldCheck,
  History,
  Download,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Target,
  Heart,
  Package,
  Presentation,
  HeartHandshake,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME, ROUTES } from "@/constants";
import { useAuthContext } from "@/context/AuthContext";

const navItems = [
  {
    label: "Dashboard",
    href: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    managerOnly: false,
  },
  {
    label: "Presentation Analytics",
    href: ROUTES.ANALYTICS,
    icon: Presentation,
    managerOnly: false,
  },
  {
    label: "Children",
    href: ROUTES.CHILDREN,
    icon: Users,
    managerOnly: false,
  },
  {
    label: "Care Plans",
    href: ROUTES.CARE_PLANS,
    icon: Target,
    managerOnly: false,
  },
  {
    label: "Healthcare & Clinic",
    href: ROUTES.HEALTHCARE,
    icon: Heart,
    managerOnly: false,
  },
  {
    label: "Social Work & Visitors",
    href: ROUTES.SOCIAL_WORK,
    icon: HeartHandshake,
    managerOnly: false,
  },
  {
    label: "Field Work",
    href: ROUTES.FIELD_WORK,
    icon: Home,
    managerOnly: false,
  },
  {
    label: "Consumables Stock",
    href: ROUTES.STOCK,
    icon: Package,
    managerOnly: false,
  },
  {
    label: "Staff & Contracts",
    href: ROUTES.STAFF,
    icon: UserCircle,
    managerOnly: false,
  },
  {
    label: "Accounts",
    href: ROUTES.ACCOUNTS,
    icon: ShieldCheck,
    managerOnly: true,
  },
  {
    label: "Reports",
    href: ROUTES.REPORTS,
    icon: FileText,
    managerOnly: false,
  },
  {
    label: "Audit Log",
    href: ROUTES.AUDIT,
    icon: History,
    managerOnly: true,
  },
  {
    label: "Export Data",
    href: ROUTES.EXPORT,
    icon: Download,
    managerOnly: true,
  },
  {
    label: "Sync Status",
    href: ROUTES.SYNC,
    icon: RefreshCw,
    managerOnly: false,
  },
  {
    label: "Settings",
    href: ROUTES.SETTINGS,
    icon: Settings,
    managerOnly: false,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isManager, isSocialWorker, profile } = useAuthContext();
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

  const visibleNavItems = navItems.filter(
    (item) => !item.managerOnly || isManager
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
              src="/logo1.png"
              alt="Jerusalem Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                // If image fails, replace with Shield icon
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
              <span className="text-[10px] text-brand-300 font-medium truncate">
                Jerusalem Home
              </span>
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button
          onClick={toggleCollapse}
          className="p-1.5 rounded-md text-brand-300 hover:text-white hover:bg-brand-800 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-400"
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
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
              ? "Manager Portal"
              : isSocialWorker
              ? "Social Worker Portal"
              : "Assistant Portal"}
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

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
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
                <span className="truncate flex-1">{item.label}</span>
              )}

              {/* Active Indicator dot */}
              {isActive && !collapsed && (
                <div className="w-1.5 h-1.5 rounded-full bg-brand-300 shrink-0" />
              )}

              {/* Floating tooltip on hover when collapsed */}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 text-white text-xs font-semibold rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                  {item.label}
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
          <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center shrink-0 shadow-inner">
            <span className="text-xs font-bold text-white">
              {profile?.name ? profile.name.charAt(0).toUpperCase() : "?"}
            </span>
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {profile?.name || "Loading..."}
              </p>
              <p className="text-[10px] text-brand-400 truncate">
                {isManager ? "Manager" : isSocialWorker ? "Social Worker" : "Assistant"}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
