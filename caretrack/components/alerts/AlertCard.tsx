"use client";

import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/types";
import {
  SEVERITY_CONFIG,
  ALERT_TYPE_LABELS,
} from "@/lib/alerts/alertHelpers";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  alert: Alert;
  onDismiss: (id: string) => void;
}

export default function AlertCard({ alert, onDismiss }: AlertCardProps) {
  const config = SEVERITY_CONFIG[alert.severity];

  return (
    <div
      className={cn(
        "group relative flex items-start gap-4 p-4 rounded-xl border",
        "transition-all duration-200 hover:shadow-sm",
        config.bg,
        config.border
      )}
    >
      {/* Emoji icon */}
      <div className="text-xl mt-0.5 shrink-0 leading-none select-none">
        {alert.title.split(" ")[0]}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            {/* Type badge */}
            <Badge
              variant="outline"
              className={cn("text-[10px] mb-1.5 font-semibold", config.badge)}
            >
              {ALERT_TYPE_LABELS[alert.type]}
            </Badge>

            {/* Title — strip emoji prefix */}
            <p className={cn("text-sm font-semibold leading-snug", config.text)}>
              {alert.title.split(" ").slice(1).join(" ")}
            </p>
          </div>

          {/* Dismiss */}
          <button
            onClick={() => onDismiss(alert.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/60 text-gray-500 hover:text-gray-700 shrink-0"
            aria-label="Dismiss alert"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
          {alert.description}
        </p>

        {/* Action link */}
        <Link
          href={alert.linkHref}
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-semibold mt-2.5",
            "hover:underline transition-colors",
            config.text
          )}
        >
          {alert.linkLabel}
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
