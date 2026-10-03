"use client";

import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, Briefcase, ChevronRight, MapPin } from "lucide-react";
import { StaffProfile } from "@/types";
import { getInitials, cn } from "@/lib/utils";
import { ROUTES } from "@/constants";

interface StaffCardProps {
  staff: StaffProfile;
}

export default function StaffCard({ staff }: StaffCardProps) {
  const router = useRouter();

  return (
    <Card
      className="border shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
      onClick={() => router.push(`${ROUTES.STAFF}/${staff.id}`)}
    >
      <CardContent className="p-5">
        {/* Top — avatar + status badge */}
        <div className="flex items-start justify-between mb-4">
          <Avatar className="w-14 h-14 border-2 border-violet-100">
            <AvatarImage src={staff.photoURL || ""} alt={staff.name} />
            <AvatarFallback className="bg-violet-100 text-violet-700 font-bold text-lg">
              {getInitials(staff.name)}
            </AvatarFallback>
          </Avatar>

          {/* Active/Inactive badge */}
          <Badge
            variant="outline"
            className={cn(
              "text-[11px] font-medium px-2 py-0.5",
              staff.isActive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-gray-100 text-gray-500 border-gray-200"
            )}
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full mr-1.5 inline-block",
                staff.isActive ? "bg-emerald-500" : "bg-gray-400"
              )}
            />
            {staff.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>

        {/* Name + position */}
        <div className="mb-3 space-y-1">
          <h3 className="font-semibold text-gray-900 text-base group-hover:text-violet-700 transition-colors truncate">
            {staff.name}
          </h3>
          <div className="flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span className="text-sm text-muted-foreground truncate">
              {staff.position}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] font-semibold px-2 py-0.5 capitalize",
                staff.staffType === "volunteer"
                  ? "bg-amber-50 text-amber-800 border-amber-300"
                  : staff.staffType === "intern"
                  ? "bg-indigo-50 text-indigo-800 border-indigo-300"
                  : staff.staffType === "field_worker"
                  ? "bg-teal-50 text-teal-800 border-teal-300"
                  : "bg-violet-50 text-violet-700 border-violet-200"
              )}
            >
              {staff.staffType === "volunteer"
                ? "Volunteer"
                : staff.staffType === "intern"
                ? "Intern"
                : staff.staffType === "field_worker"
                ? "Field Worker"
                : "Permanent"}
            </Badge>

            {staff.dutyStation && (
              <span className="text-[11px] text-gray-600 truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                {staff.dutyStation}
              </span>
            )}
          </div>
        </div>

        {/* Contact info */}
        <div className="space-y-1.5 border-t pt-3">
          {staff.email && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
              <span className="text-violet-500 font-bold text-[11px]">@</span>
              <span className="truncate text-violet-700 font-medium">{staff.email}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5 truncate">
              <Phone className="w-3.5 h-3.5 shrink-0 text-violet-400" />
              <span className="truncate">{staff.phone || "No phone listed"}</span>
            </div>
            {staff.contractId && (
              <span className="font-mono text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                {staff.contractId}
              </span>
            )}
          </div>
        </div>

        {/* View arrow */}
        <div className="flex items-center justify-end mt-3 text-violet-500 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs font-medium">View profile</span>
          <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
        </div>
      </CardContent>
    </Card>
  );
}
