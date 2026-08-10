"use client";

import { useState, useRef, useEffect } from "react";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAlerts } from "@/hooks/useAlerts";
import NotificationDropdown from "./NotificationDropdown";

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const {
    alerts,
    unreadCount,
    loading,
    markAllRead,
    dismissAlert,
    refresh,
  } = useAlerts();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleBellClick = () => {
    const opening = !isOpen;
    setIsOpen(opening);
    if (opening) {
      setHasOpened(true);
      if (unreadCount > 0) {
        markAllRead();
      }
    }
  };

  const showBadge = unreadCount > 0 && !hasOpened;

  return (
    <div ref={bellRef} className="relative">
      <button
        onClick={handleBellClick}
        className={cn(
          "relative p-2 rounded-lg transition-all duration-200",
          "hover:bg-gray-100 active:scale-95",
          isOpen && "bg-gray-100"
        )}
        aria-label={`Notifications${unreadCount > 0 ? ` — ${unreadCount} alerts` : ""}`}
      >
        <Bell
          className={cn(
            "w-5 h-5 transition-colors",
            isOpen ? "text-brand-600" : "text-gray-600 hover:text-gray-800"
          )}
        />

        {showBadge && (
          <span
            className={cn(
              "absolute -top-0.5 -right-0.5",
              "min-w-[18px] h-[18px] px-1",
              "bg-red-500 text-white rounded-full",
              "text-[10px] font-bold",
              "flex items-center justify-center",
              "animate-pulse",
              "border-2 border-white"
            )}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}

        {loading && !showBadge && (
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-400 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 z-50">
          <NotificationDropdown
            alerts={alerts}
            loading={loading}
            onDismiss={dismissAlert}
            onMarkAllRead={markAllRead}
            onRefresh={refresh}
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
