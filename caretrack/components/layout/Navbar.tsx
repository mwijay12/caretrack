"use client";

import { useRouter } from "next/navigation";
import { Menu, LogOut, User, ChevronDown, Shield, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthContext } from "@/context/AuthContext";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { signOut } from "@/lib/firebase/auth";
import { clearSessionCookie } from "@/lib/cookies";
import { getInitials } from "@/lib/utils";
import NotificationBell from "@/components/alerts/NotificationBell";
import SearchInput from "@/components/search/SearchInput";
import SearchPalette from "@/components/search/SearchPalette";
import OfflineSyncQuickPill from "@/components/offline/OfflineSyncQuickPill";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import { ROUTES } from "@/constants";

interface NavbarProps {
  onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const router = useRouter();
  const { user, profile, isManager, isSocialWorker, loading, isDemo, exitDemoMode } = useAuthContext();
  const { settings } = useCenterSettings();
  const { setIsOpen: setOpenSearch } = useGlobalSearch();
  const { t } = useLanguage();

  const handleLogout = async () => {
    clearSessionCookie();
    if (isDemo) {
      exitDemoMode();
    } else {
      await signOut();
    }
    router.replace(ROUTES.LOGIN);
  };

  const centerTitle = settings?.centerName || "CareTrack Center";
  const logoSrc = settings?.logoURL || "/logo1.png";
  const displayName = profile?.name || user?.displayName || user?.email?.split("@")[0] || "Staff Member";
  const initials = getInitials(displayName);
  const userPhoto = profile?.photoURL || user?.photoURL || "";

  const roleLabel = isDemo
    ? "Guest Preview"
    : isManager
    ? t("role_manager", "Manager")
    : isSocialWorker
    ? t("role_social_worker", "Social Worker")
    : t("role_assistant", "Staff");
  const roleBadgeClass = isDemo
    ? "bg-emerald-100 text-emerald-700 border-emerald-200"
    : isManager
    ? "bg-purple-100 text-purple-700 border-purple-200"
    : isSocialWorker
    ? "bg-blue-100 text-blue-700 border-blue-200"
    : "bg-emerald-100 text-emerald-700 border-emerald-200";

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-3.5 sm:px-6 sticky top-0 z-30 shadow-2xs">
      {/* Search Palette Modal */}
      <SearchPalette />

      {/* Left side: Mobile Menu + Center Branding */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9 text-slate-700 hover:bg-slate-100"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2">
          <img
            src={logoSrc}
            alt={`${centerTitle} Logo`}
            className="w-8 h-8 rounded-lg object-contain bg-slate-50 border border-slate-200 p-0.5"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight hidden sm:block max-w-[240px] truncate" title={centerTitle}>
              {centerTitle}
            </p>
            <p className="text-xs font-bold text-slate-900 tracking-tight sm:hidden max-w-[130px] truncate" title={centerTitle}>
              {centerTitle}
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Desktop Global Search Bar */}
      <div className="hidden sm:flex flex-1 justify-center px-4 max-w-md">
        <SearchInput />
      </div>

      {/* Right side: Mobile Search Icon + Sync + Notification Bell + User Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Mobile Search Trigger Icon */}
        <button
          type="button"
          onClick={() => setOpenSearch(true)}
          className="sm:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          title="Search records"
        >
          <Search className="w-4 h-4 text-slate-600" />
        </button>

        {/* Universal Offline & Sync Status Quick Pill */}
        <div className="inline-flex">
          <OfflineSyncQuickPill />
        </div>

        {/* Language Switcher (Instant Toggle/Dropdown) */}
        <LanguageSwitcher />

        {/* Real-time Notification Bell — hidden in guest preview */}
        {!isDemo && <NotificationBell />}

        {/* User Dropdown Profile */}
        {!loading && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 pl-1.5 pr-1 py-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer">
                <Avatar className="w-8 h-8 ring-2 ring-blue-500/20">
                  <AvatarImage
                    src={userPhoto}
                    alt={displayName}
                  />
                  <AvatarFallback className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start text-left">
                  <span className="text-xs font-bold text-slate-900 leading-tight max-w-[110px] truncate">
                    {displayName}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${roleBadgeClass} leading-tight mt-0.5`}>
                    {roleLabel}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56 p-1.5 shadow-xl border-slate-200">
              <DropdownMenuLabel className="font-normal px-2 py-1.5">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-semibold w-fit mt-1 ${roleBadgeClass}`}
                  >
                    <Shield className="w-2.5 h-2.5 mr-1" />
                    {roleLabel} {isDemo ? "• Read Only" : "• Firebase Verified"}
                  </Badge>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => router.push(ROUTES.SETTINGS)}
                className="cursor-pointer text-xs font-medium text-slate-700"
              >
                <User className="w-4 h-4 mr-2 text-slate-500" />
                {t("nav_my_profile", "My Profile & Settings")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer text-xs font-medium text-red-600 focus:text-red-700 focus:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                {isDemo ? "Toka Guest Preview" : t("nav_logout", "Log out of System")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
