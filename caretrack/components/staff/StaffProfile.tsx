"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Briefcase,
  Phone,
  Pencil,
  Clock,
  Info,
  UserCircle,
  CheckCircle2,
  XCircle,
  MapPin,
} from "lucide-react";
import { StaffProfile as StaffProfileType } from "@/types";
import { getInitials, formatDate, cn } from "@/lib/utils";
import { useRole } from "@/hooks/useRole";
import DeleteStaffDialog from "./DeleteStaffDialog";
import EditStaffForm from "./EditStaffForm";

function InfoRow({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value: string | undefined | null;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      {multiline ? (
        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
          {value || "—"}
        </p>
      ) : (
        <p className="text-sm font-medium text-gray-900">
          {value || "—"}
        </p>
      )}
    </div>
  );
}

interface StaffProfileProps {
  staff: StaffProfileType;
  onStaffUpdated: (updatedStaff: StaffProfileType) => void;
}

export default function StaffProfile({
  staff: initialStaff,
  onStaffUpdated,
}: StaffProfileProps) {
  const { can, isManager } = useRole();
  const [staff, setStaff] = useState<StaffProfileType>(initialStaff);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = (updatedStaff: StaffProfileType) => {
    setStaff(updatedStaff);
    setIsEditing(false);
    onStaffUpdated(updatedStaff);
  };

  // ── Edit mode ────────────────────────────────────────────────
  if (isEditing) {
    return (
      <div className="space-y-4">
        {/* Edit mode header */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
            <Pencil className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Edit Staff Profile
            </h2>
            <p className="text-sm text-muted-foreground">
              Editing — {staff.name}
            </p>
          </div>
        </div>

        <EditStaffForm
          staff={staff}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  // ── View mode ────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              {/* Avatar */}
              <Avatar className="w-24 h-24 border-4 border-violet-100 shrink-0">
                <AvatarImage
                  src={staff.photoURL || ""}
                  alt={staff.name}
                />
                <AvatarFallback className="bg-violet-100 text-violet-700 text-2xl font-bold">
                  {getInitials(staff.name)}
                </AvatarFallback>
              </Avatar>

              {/* Name + meta */}
              <div className="space-y-2">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {staff.name}
                  </h1>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                    <Briefcase className="w-4 h-4 text-violet-400 shrink-0" />
                    <span className="text-muted-foreground text-sm font-medium">
                      {staff.position}
                    </span>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs font-medium px-2.5 py-0.5",
                      staff.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-gray-100 text-gray-500 border-gray-200"
                    )}
                  >
                    {staff.isActive ? (
                      <CheckCircle2 className="w-3 h-3 mr-1.5 text-emerald-500 inline-block" />
                    ) : (
                      <XCircle className="w-3 h-3 mr-1.5 text-gray-400 inline-block" />
                    )}
                    {staff.isActive ? "Active" : "Inactive"}
                  </Badge>

                  {/* Staff Type Badge */}
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs capitalize font-semibold px-2.5 py-0.5",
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
                      : "Permanent Staff"}
                  </Badge>

                  {staff.dutyStation && (
                    <Badge variant="secondary" className="bg-gray-100 text-gray-800 text-xs flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-gray-500" />
                      {staff.dutyStation}
                    </Badge>
                  )}

                  {staff.contractId && (
                    <Badge variant="outline" className="font-mono text-xs bg-purple-50 text-purple-700 border-purple-200">
                      ID: {staff.contractId}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            {(can("staff:edit") || can("staff:delete")) && (
              <div className="flex items-center gap-2 shrink-0 self-stretch sm:self-auto justify-end">
                {can("staff:edit") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="border-violet-200 text-violet-700 hover:bg-violet-50"
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
                {can("staff:delete") && (
                  <DeleteStaffDialog staff={staff} />
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Information */}
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Phone className="w-4 h-4 text-violet-500" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <InfoRow label="Full Name" value={staff.name} />
            {staff.email && (
              <>
                <Separator />
                <InfoRow label="Email Address" value={staff.email} />
              </>
            )}
            <Separator />
            <InfoRow
              label="Phone Number"
              value={staff.phone}
            />
            <Separator />
            <InfoRow
              label="Employment Status"
              value={staff.isActive ? "Active" : "Inactive"}
            />
          </CardContent>
        </Card>

        {/* Employment Contract & Stationing */}
        <Card className="border shadow-sm border-l-4 border-l-violet-500">
          <CardHeader className="pb-3 bg-violet-50/40">
            <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-violet-600" />
              Contract & Duty Station (Mkataba wa Kazi)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <InfoRow label="Duty Station / Location" value={staff.dutyStation || "Main Center - Block A"} />
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Contract ID" value={staff.contractId || "—"} />
              <InfoRow
                label="Staff Type"
                value={
                  staff.staffType === "volunteer"
                    ? "Volunteer (Mjitoleo)"
                    : staff.staffType === "intern"
                    ? "Internship (Intern)"
                    : staff.staffType === "field_worker"
                    ? "Field Worker"
                    : "Permanent Employee"
                }
              />
            </div>
            <Separator />
            <InfoRow label="Department / Unit" value={staff.department || "General"} />
            {staff.supervisor && (
              <>
                <Separator />
                <InfoRow label="Reporting Supervisor" value={staff.supervisor} />
              </>
            )}
            {(staff.contractStartDate || staff.contractEndDate) && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <InfoRow label="Contract Start" value={staff.contractStartDate ? formatDate(staff.contractStartDate) : "—"} />
                  <InfoRow label="Contract End" value={staff.contractEndDate ? formatDate(staff.contractEndDate) : "Ongoing"} />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Notes */}
        {(staff.notes || isManager) && (
          <Card className="border shadow-sm lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Info className="w-4 h-4 text-violet-500" />
                Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <InfoRow
                label="Notes"
                value={
                  staff.notes || "No additional notes recorded."
                }
                multiline
              />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Record Meta */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
        <Clock className="w-3.5 h-3.5" />
        <span>
          Record created {formatDate(staff.createdAt)} · Last
          updated {formatDate(staff.updatedAt)}
        </span>
      </div>
    </div>
  );
}
