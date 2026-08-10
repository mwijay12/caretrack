"use client";

import { format, parseISO } from "date-fns";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  User,
  Calendar,
  MapPin,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TimelineEvent } from "@/types";
import { EVENT_TYPE_CONFIG } from "@/constants";
import { cn } from "@/lib/utils";

interface TimelineEventCardProps {
  event: TimelineEvent;
  isManager: boolean;
  onEdit: (event: TimelineEvent) => void;
  onDelete: (event: TimelineEvent) => void;
}

export default function TimelineEventCard({
  event,
  isManager,
  onEdit,
  onDelete,
}: TimelineEventCardProps) {
  const config = EVENT_TYPE_CONFIG[event.type];

  const formattedDate = (() => {
    try {
      return format(parseISO(event.eventDate), "dd MMMM yyyy");
    } catch {
      return event.eventDate;
    }
  })();

  return (
    <div className="relative bg-white border border-gray-200 rounded-xl p-4 transition-shadow duration-200 hover:shadow-sm min-w-0 max-w-full overflow-hidden">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <Badge variant="outline" className={cn("text-xs font-semibold gap-1 shrink-0", config.badgeClass)}>
            <span>{config.emoji}</span>
            {config.label}
          </Badge>

          <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
            <Calendar className="w-3 h-3" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {isManager && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-muted-foreground hover:text-gray-700">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => onEdit(event)} className="text-xs cursor-pointer">
                <Pencil className="w-3.5 h-3.5 mr-2" />
                Edit Event
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDelete(event)} className="text-xs text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <h4 className="text-sm font-semibold text-gray-900 mb-1 break-words min-w-0">
        {event.title}
      </h4>

      {event.description && (
        <p className="text-xs text-gray-600 leading-relaxed mb-3 break-words min-w-0 whitespace-pre-wrap">
          {event.description}
        </p>
      )}

      {event.metadata && (
        <div className="space-y-1 mb-3 min-w-0">
          {event.metadata.dischargeDestination && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0 break-words">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                <span className="font-medium">Destination:</span> {event.metadata.dischargeDestination}
              </span>
            </div>
          )}
          {event.metadata.dischargeReason && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0 break-words">
              <FileText className="w-3 h-3 shrink-0" />
              <span className="truncate">
                <span className="font-medium">Reason:</span> {event.metadata.dischargeReason}
              </span>
            </div>
          )}
          {event.metadata.transferDestination && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0 break-words">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                <span className="font-medium">Transferred to:</span> {event.metadata.transferDestination}
              </span>
            </div>
          )}
          {event.metadata.medicalProvider && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0 break-words">
              <User className="w-3 h-3 shrink-0" />
              <span className="truncate">
                <span className="font-medium">Provider:</span> {event.metadata.medicalProvider}
              </span>
            </div>
          )}
          {event.metadata.educationInstitution && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0 break-words">
              <FileText className="w-3 h-3 shrink-0" />
              <span className="truncate">
                <span className="font-medium">Institution:</span> {event.metadata.educationInstitution}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[10px] text-gray-400 pt-2 border-t border-gray-50 min-w-0">
        <User className="w-3 h-3 shrink-0" />
        <span className="truncate">
          Added by {event.createdByName}
          {event.updatedAt && " · Edited"}
        </span>
      </div>
    </div>
  );
}
