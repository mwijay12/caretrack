"use client";

import Link from "next/link";
import { X, ArrowRight } from "lucide-react";
import { Alert } from "@/types";
import { SEVERITY_CONFIG } from "@/lib/alerts/alertHelpers";
import { cn } from "@/lib/utils";

interface AlertItemProps {
  alert: Alert;
  onDismiss: (id: string) => void;
  onClose?: () => void;
}

export default function AlertItem({
  alert,
  onDismiss,
  onClose,
}: AlertItemProps) {
  const config = SEVERITY_CONFIG[alert.severity];

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 p-3 rounded-lg border transition-colors",
        "hover:brightness-95",
        config.bg,
        config.border
      )}
    >
      {/* Severity dot */}
      <div
        className={cn(
          "w-2 h-2 rounded-full mt-1.5 shrink-0",
          config.dot
        )}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-xs font-semibold leading-tight",
              config.text
            )}
          >
            {alert.title}
          </p>

          {/* Dismiss button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDismiss(alert.id);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-0.5 rounded hover:bg-white/50"
            aria-label="Dismiss alert"
          >
            <X className="w-3 h-3 text-gray-500" />
          </button>
        </div>

        <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
          {alert.description}
        </p>

        {/* Action link */}
        <Link
          href={alert.linkHref}
          onClick={onClose}
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium mt-1.5 hover:underline",
            config.text
          )}
        >
          {alert.linkLabel}
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
