"use client";

import { RefreshCw, CheckCheck } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import AlertItem from "./AlertItem";
import AlertEmptyState from "./AlertEmptyState";
import { Alert } from "@/types";
import { cn } from "@/lib/utils";

interface NotificationDropdownProps {
  alerts: Alert[];
  loading: boolean;
  onDismiss: (id: string) => void;
  onMarkAllRead: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export default function NotificationDropdown({
  alerts,
  loading,
  onDismiss,
  onMarkAllRead,
  onRefresh,
  onClose,
}: NotificationDropdownProps) {
  return (
    <div className="w-full sm:w-80 max-w-md bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/80">
        <div>
          <h3 className="text-sm font-bold text-gray-900">
            Notifications
          </h3>
          {alerts.length > 0 && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {alerts.length} active alert{alerts.length === 1 ? "" : "s"}
            </p>
          )}
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-muted-foreground hover:text-gray-700"
            aria-label="Refresh alerts"
          >
            <RefreshCw
              className={cn("w-3.5 h-3.5", loading && "animate-spin")}
            />
          </button>

          {alerts.length > 0 && (
            <button
              onClick={() => {
                onMarkAllRead();
                onClose();
              }}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-muted-foreground hover:text-gray-700"
              aria-label="Mark all as read"
            >
              <CheckCheck className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Alert list */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground" />
          <span className="text-xs text-muted-foreground ml-2">
            Loading alerts...
          </span>
        </div>
      ) : alerts.length === 0 ? (
        <AlertEmptyState inDropdown />
      ) : (
        <ScrollArea className="h-80">
          <div className="p-3 space-y-2">
            {alerts.map((alert) => (
              <AlertItem
                key={alert.id}
                alert={alert}
                onDismiss={onDismiss}
                onClose={onClose}
              />
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Footer */}
      {alerts.length > 0 && (
        <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50/80">
          <button
            onClick={() => {
              onMarkAllRead();
              onClose();
            }}
            className="text-xs text-brand-600 hover:text-brand-700 font-medium hover:underline w-full text-center"
          >
            Mark all as read · Clear badge
          </button>
        </div>
      )}
    </div>
  );
}
