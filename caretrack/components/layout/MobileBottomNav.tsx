"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Presentation,
  Settings,
  Package,
} from "lucide-react";
import { ROUTES } from "@/constants";

interface MobileNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  matchPrefix?: boolean;
}

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  {
    label: "Home",
    href: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "Children",
    href: ROUTES.CHILDREN,
    icon: Users,
    matchPrefix: true,
  },
  {
    label: "Reports",
    href: ROUTES.REPORTS,
    icon: FileText,
    matchPrefix: true,
  },
  {
    label: "Analytics",
    href: ROUTES.ANALYTICS,
    icon: Presentation,
    matchPrefix: true,
  },
  {
    label: "Settings",
    href: ROUTES.SETTINGS,
    icon: Settings,
    matchPrefix: true,
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-4 inset-x-3 z-40 md:hidden flex justify-center pointer-events-none animate-fade-in-up">
      <nav
        aria-label="Mobile Navigation"
        className="pointer-events-auto max-w-sm w-full bg-slate-900/95 backdrop-blur-lg border border-slate-700/60 rounded-full px-2.5 py-1.5 shadow-2xl flex items-center justify-between gap-1"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === ROUTES.DASHBOARD
              ? pathname === ROUTES.DASHBOARD
              : item.matchPrefix
              ? pathname.startsWith(item.href)
              : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`transition-all duration-300 ease-out select-none ${
                isActive
                  ? "bg-white text-slate-950 font-bold px-3.5 py-2 rounded-full shadow-md flex items-center gap-1.5 shrink-0"
                  : "text-slate-400 hover:text-white p-2.5 rounded-full flex items-center justify-center shrink-0 active:scale-90"
              }`}
            >
              <Icon className={`${isActive ? "w-4 h-4 text-slate-950" : "w-5 h-5"}`} />
              {isActive && (
                <span className="text-xs font-bold tracking-tight">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
