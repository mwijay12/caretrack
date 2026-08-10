"use client";

import { useState } from "react";
import { Bell, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AlertCard from "./AlertCard";
import AlertEmptyState from "./AlertEmptyState";
import { useAlerts } from "@/hooks/useAlerts";

const INITIAL_VISIBLE = 4;

export default function DashboardAlertCards() {
  const { alerts, loading, error, dismissAlert, refresh } = useAlerts();

  const [showAll, setShowAll] = useState(false);

  const visibleAlerts = showAll
    ? alerts
    : alerts.slice(0, INITIAL_VISIBLE);

  const hasMore = alerts.length > INITIAL_VISIBLE;

  const urgentCount = alerts.filter(
    (a) => a.severity === "success" || a.severity === "urgent"
  ).length;
  const warningCount = alerts.filter(
    (a) => a.severity === "warning"
  ).length;

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Section header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-bold text-gray-800">
            Active Alerts & Reminders
          </h2>

          {/* Counts */}
          {alerts.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Badge
                variant="outline"
                className="text-[10px] bg-gray-100 text-gray-600 border-gray-200"
              >
                {alerts.length} total
              </Badge>
              {urgentCount > 0 && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200"
                >
                  {urgentCount} today
                </Badge>
              )}
              {warningCount > 0 && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-amber-50 text-amber-700 border-amber-200"
                >
                  {warningCount} need action
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Refresh */}
        <button
          onClick={refresh}
          className="text-xs text-muted-foreground hover:text-gray-700 flex items-center gap-1 transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700">{error}</p>
        </div>
      )}

      {/* Alert cards */}
      {alerts.length === 0 ? (
        <AlertEmptyState />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onDismiss={dismissAlert}
              />
            ))}
          </div>

          {/* Show more/less */}
          {hasMore && (
            <button
              onClick={() => setShowAll((s) => !s)}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-gray-700 py-2 transition-colors"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Show fewer alerts
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Show {alerts.length - INITIAL_VISIBLE} more alerts
                </>
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}
