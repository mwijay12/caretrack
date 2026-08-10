"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PDFFormState } from "@/hooks/usePDFReport";
import { FileText, SlidersHorizontal, User, Calendar, MessageSquare } from "lucide-react";

interface PDFReportFormProps {
  formState: PDFFormState;
  onUpdate: <K extends keyof PDFFormState>(
    key: K,
    value: PDFFormState[K]
  ) => void;
  totalChildrenCount: number;
  totalStaffCount: number;
}

export default function PDFReportForm({
  formState,
  onUpdate,
  totalChildrenCount,
  totalStaffCount,
}: PDFReportFormProps) {
  return (
    <div className="space-y-5">
      {/* Basic Metadata */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-600" />
            Report Metadata
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700">
              Report Title
            </Label>
            <Input
              value={formState.reportTitle}
              onChange={(e) => onUpdate("reportTitle", e.target.value)}
              placeholder="e.g. Monthly Progress Report — October 2024"
              className="h-9 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-400" />
                From Date
              </Label>
              <Input
                type="date"
                value={formState.dateFrom}
                onChange={(e) => onUpdate("dateFrom", e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-400" />
                To Date
              </Label>
              <Input
                type="date"
                value={formState.dateTo}
                onChange={(e) => onUpdate("dateTo", e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
              <User className="w-3 h-3 text-gray-400" />
              Prepared By
            </Label>
            <Input
              value={formState.preparedBy}
              onChange={(e) => onUpdate("preparedBy", e.target.value)}
              placeholder="Manager Name"
              className="h-9 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sections to Include */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-brand-600" />
            Included Sections & Filters
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-1 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-800">
                Summary Statistics
              </p>
              <p className="text-[10px] text-muted-foreground">
                Overview metrics card grid
              </p>
            </div>
            <Switch
              checked={formState.includeStats}
              onCheckedChange={(checked) => onUpdate("includeStats", checked)}
            />
          </div>

          <div className="space-y-2 py-1 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-800">
                  Children Profiles ({totalChildrenCount})
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Summary list of children
                </p>
              </div>
              <Switch
                checked={formState.includeChildren}
                onCheckedChange={(checked) => onUpdate("includeChildren", checked)}
              />
            </div>

            {formState.includeChildren && (
              <div className="pt-1">
                <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1 block">
                  Children Filter
                </Label>
                <Select
                  value={formState.childrenStatusFilter}
                  onValueChange={(val: "all" | "active" | "discharged") =>
                    onUpdate("childrenStatusFilter", val)
                  }
                >
                  <SelectTrigger className="h-8 text-xs bg-white">
                    <SelectValue placeholder="All Children" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Children ({totalChildrenCount})</SelectItem>
                    <SelectItem value="active">Active Only</SelectItem>
                    <SelectItem value="discharged">Discharged Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between py-1 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-800">
                Staff Directory ({totalStaffCount})
              </p>
              <p className="text-[10px] text-muted-foreground">
                Active staff members table
              </p>
            </div>
            <Switch
              checked={formState.includeStaff}
              onCheckedChange={(checked) => onUpdate("includeStaff", checked)}
            />
          </div>

          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-xs font-semibold text-gray-800">
                Notes & Signature
              </p>
              <p className="text-[10px] text-muted-foreground">
                Manager remarks and signature lines
              </p>
            </div>
            <Switch
              checked={formState.includeNotes}
              onCheckedChange={(checked) => onUpdate("includeNotes", checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notes & Observations */}
      {formState.includeNotes && (
        <Card className="border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              Notes & Observations
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Textarea
              value={formState.notes}
              onChange={(e) => onUpdate("notes", e.target.value)}
              placeholder="Enter monthly center highlights, challenges, health notes, or recommendations..."
              className="text-xs min-h-[100px] leading-relaxed"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
