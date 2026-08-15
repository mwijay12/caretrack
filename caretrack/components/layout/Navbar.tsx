"use client";

import { useRouter } from "next/navigation";
import { Menu, LogOut, User, ChevronDown, Shield } from "lucide-react";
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
import { signOut } from "@/lib/firebase/auth";
import { clearSessionCookie } from "@/lib/cookies";
import { getInitials } from "@/lib/utils";
import NotificationBell from "@/components/alerts/NotificationBell";
import SearchInput from "@/components/search/SearchInput";
import SearchPalette from "@/components/search/SearchPalette";
import FirestoreSyncIndicator from "@/components/ui/FirestoreSyncIndicator";
import SyncHealthBadge from "@/components/offline/SyncHealthBadge";
import { ROUTES } from "@/constants";

interface NavbarProps {
  onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const router = useRouter();
  const { user, profile, isManager, loading } = useAuthContext();
  const { settings } = useCenterSettings();

  const handleLogout = async () => {
    clearSessionCookie();
    await signOut();
    router.replace(ROUTES.LOGIN);
  };

  const centerTitle = settings?.centerName || "Jerusalem Children's Home";
  const logoSrc = settings?.logoURL || "/logo1.png";
  const displayName = profile?.name || user?.email || "User";
  const initials = getInitials(displayName);
  const roleLabel = isManager ? "Manager" : "Assistant";
  const roleBadgeClass = isManager
    ? "bg-brand-100 text-brand-700 border-brand-200"
    : "bg-gray-100 text-gray-600 border-gray-200";

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 shadow-sm">
      {/* Search Palette Modal */}
      <SearchPalette />

      {/* Left side */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2.5">
          <img
            src={logoSrc}
            alt="Jerusalem Logo"
            className="w-8 h-8 rounded-lg object-contain bg-slate-50 border border-slate-200 p-0.5"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
          <div>
            <p className="text-xs sm:text-sm font-bold text-gray-900 truncate max-w-[120px] xs:max-w-[160px] sm:max-w-xs md:max-w-sm tracking-tight">
              {centerTitle}
            </p>
          </div>
        </div>
      </div>

      {/* Middle — Global Search Input */}
      <div className="flex-1 flex justify-center px-2 sm:px-4 min-w-0">
        <SearchInput />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Sync Health Badge (queue issues / pending counts) */}
        <div className="hidden md:inline-flex">
          <SyncHealthBadge />
        </div>

        {/* Firestore Sync Indicator */}
        <div className="hidden sm:inline-flex">
          <FirestoreSyncIndicator />
        </div>

        {/* Real-time Notification Bell */}
        <NotificationBell />

        {/* User Dropdown */}
        {!loading && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 pl-2 pr-1 py-1.5 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none">
                <Avatar className="w-8 h-8">
                  <AvatarImage
                    src={profile?.photoURL || ""}
                    alt={displayName}
                  />
                  <AvatarFallback className="bg-brand-600 text-white text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-sm font-medium text-gray-900 leading-tight max-w-[120px] truncate">
                    {displayName}
                  </span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${roleBadgeClass} leading-tight`}>
                    {roleLabel}
                  </span>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {displayName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-[10px] w-fit mt-1 ${roleBadgeClass}`}
                  >
                    <Shield className="w-2.5 h-2.5 mr-1" />
                    {roleLabel}
                  </Badge>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => router.push(ROUTES.SETTINGS)}
                className="cursor-pointer"
              >
                <User className="w-4 h-4 mr-2 text-gray-500" />
                My Profile
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
