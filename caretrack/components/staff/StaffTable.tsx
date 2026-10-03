"use client";

import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronRight, Phone, MapPin } from "lucide-react";
import { StaffProfile } from "@/types";
import { getInitials, cn } from "@/lib/utils";
import { ROUTES } from "@/constants";

interface StaffTableProps {
  staff: StaffProfile[];
}

export default function StaffTable({ staff }: StaffTableProps) {
  const router = useRouter();

  return (
    <div className="rounded-lg border bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50 hover:bg-gray-50">
            <TableHead className="font-semibold text-gray-700 w-[240px]">
              Staff Member
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              Type / Category
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              Duty Station & Contract ID
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              Position
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              Status
            </TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.map((member) => (
            <TableRow
              key={member.id}
              className="cursor-pointer hover:bg-violet-50 transition-colors"
              onClick={() => router.push(`${ROUTES.STAFF}/${member.id}`)}
            >
              {/* Name + avatar */}
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarImage
                      src={member.photoURL || ""}
                      alt={member.name}
                    />
                    <AvatarFallback className="bg-violet-100 text-violet-700 text-xs font-bold">
                      {getInitials(member.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-gray-900 text-sm">
                    {member.name}
                  </span>
                </div>
              </TableCell>

              {/* Staff Type */}
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[11px] font-semibold px-2 py-0.5 capitalize",
                    member.staffType === "volunteer"
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : member.staffType === "intern"
                      ? "bg-indigo-50 text-indigo-800 border-indigo-300"
                      : member.staffType === "field_worker"
                      ? "bg-teal-50 text-teal-800 border-teal-300"
                      : "bg-violet-50 text-violet-700 border-violet-200"
                  )}
                >
                  {member.staffType === "volunteer"
                    ? "Volunteer"
                    : member.staffType === "intern"
                    ? "Intern"
                    : member.staffType === "field_worker"
                    ? "Field Worker"
                    : member.staffType === "contract"
                    ? "Contract"
                    : "Permanent"}
                </Badge>
              </TableCell>

              {/* Station & Contract ID */}
              <TableCell>
                <div className="space-y-0.5 text-xs">
                  <span className="font-medium text-gray-800 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                    {member.dutyStation || "Main Center"}
                  </span>
                  {member.contractId && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      ID: {member.contractId}
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Position */}
              <TableCell className="text-sm text-gray-600">
                {member.position}
              </TableCell>

              {/* Status */}
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[11px] font-medium px-2 py-0.5",
                    member.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-100 text-gray-500 border-gray-200"
                  )}
                >
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full mr-1.5 inline-block",
                      member.isActive ? "bg-emerald-500" : "bg-gray-400"
                    )}
                  />
                  {member.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>

              {/* Arrow */}
              <TableCell>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
