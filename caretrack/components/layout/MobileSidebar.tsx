"use client";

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
  Target,
  Heart,
  Package,
  Presentation,
  HeartHandshake,
  Home,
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
    label: "Settings",
    href: ROUTES.SETTINGS,
    icon: Settings,
    managerOnly: false,
  },
];

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname();
  const { isManager, isSocialWorker, profile } = useAuthContext();

  const visibleNavItems = navItems.filter(
    (item) => !item.managerOnly || isManager
  );

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="left"
        className="p-0 w-72 bg-brand-900 border-brand-800"
      >
        {/* Header */}
        <SheetHeader className="px-6 py-5 border-b border-brand-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden p-0.5 border border-white/20">
                <img
                  src="/logo1.png"
                  alt="Jerusalem Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <ShieldCheck className="w-5 h-5 text-white hidden" />
              </div>
              <div className="flex flex-col text-left">
                <SheetTitle className="text-white font-bold text-lg leading-tight">
                  {APP_NAME}
                </SheetTitle>
                <span className="text-[10px] text-brand-300 font-medium">
                  Jerusalem Home
                </span>
              </div>
            </div>
          </div>
          <div className="mt-1">
            <p className="text-xs text-brand-400 font-medium uppercase tracking-wider">
              {isManager
                ? "Manager Portal"
                : isSocialWorker
                ? "Social Worker Portal"
                : "Assistant Portal"}
            </p>
          </div>
        </SheetHeader>

        {/* Navigation */}
        <nav className="px-3 py-4 space-y-0.5">
          {visibleNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== ROUTES.DASHBOARD &&
                pathname.startsWith(item.href + "/"));

            return (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                    isActive
                      ? "bg-brand-600 text-white"
                      : "text-brand-300 hover:bg-brand-800 hover:text-white"
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-4 h-4 shrink-0",
                      isActive ? "text-white" : "text-brand-400"
                    )}
                  />
                  {item.label}
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-300" />
                  )}
                </Link>
              </SheetClose>
            );
          })}
        </nav>

        {/* User info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-4 border-t border-brand-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-brand-800">
            <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-white">
                {profile?.name ? profile.name.charAt(0).toUpperCase() : "?"}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {profile?.name || "Loading..."}
              </p>
              <p className="text-[10px] text-brand-400">
                {isManager ? "Manager" : isSocialWorker ? "Social Worker" : "Assistant"}
              </p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
