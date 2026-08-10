"use client";

import { useState } from "react";
import {
  Download,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertTriangle,
  LucideIcon,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import ExportFormatSelector from "./ExportFormatSelector";
import FieldSelector from "./FieldSelector";
import ExportPreview from "./ExportPreview";
import { useDataExport } from "@/hooks/useDataExport";
import { ExportType } from "@/constants";
import { cn } from "@/lib/utils";

interface ExportCardProps {
  type: ExportType;
  title: string;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

export default function ExportCard({
  type,
  title,
  description,
  icon: Icon,
  iconColor,
  iconBg,
}: ExportCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  const {
    rows,
    loading,
    error,
    fields,
    selectedKeys,
    toggleField,
    selectAll,
    deselectAll,
    format: exportFormat,
    setFormat,
    exporting,
    exportNow,
    lastExported,
    recordCount,
    refresh,
  } = useDataExport(type);

  const handleExport = async () => {
    if (selectedKeys.length === 0) {
      toast.error("Please select at least one column to export.");
      return;
    }
    if (recordCount === 0) {
      toast.error(`No ${type} records available to export.`);
      return;
    }
    await exportNow();
    toast.success(
      `${recordCount} ${type} records exported as ${exportFormat.toUpperCase()}!`
    );
  };

  const formatLastExport = (isoStr: string) => {
    try {
      return format(parseISO(isoStr), "dd MMM yyyy 'at' HH:mm");
    } catch {
      return isoStr;
    }
  };

  return (
    <Card className="border border-gray-200 shadow-xs rounded-xl overflow-hidden">
      <CardHeader className="pb-4 bg-white">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          {/* Icon + title */}
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-gray-100",
                iconBg
              )}
            >
              <Icon className={cn("w-5 h-5", iconColor)} />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-gray-900">
                {title}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {description}
              </p>
            </div>
          </div>

          {/* Record count badge */}
          <div className="flex items-center gap-2">
            {loading ? (
              <Badge
                variant="outline"
                className="text-xs bg-gray-50 text-gray-400 border-gray-200"
              >
                Loading...
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-xs bg-brand-50 text-brand-700 border-brand-200 font-semibold"
              >
                {recordCount} record{recordCount === 1 ? "" : "s"}
              </Badge>
            )}

            {/* Refresh */}
            <button
              onClick={refresh}
              disabled={loading}
              title="Refresh data"
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-muted-foreground cursor-pointer"
            >
              <RefreshCw
                className={cn("w-3.5 h-3.5", loading && "animate-spin")}
              />
            </button>
          </div>
        </div>

        {/* Last exported info */}
        {lastExported && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-2 pt-2 border-t border-gray-100">
            <Clock className="w-3 h-3 text-gray-400" />
            <span>Last exported: {formatLastExport(lastExported)}</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-5 pt-2">
        {/* Error notice */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
        )}

        {/* Format selector */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-700">Export Format</p>
          <ExportFormatSelector
            value={exportFormat}
            onChange={setFormat}
          />
        </div>

        <Separator />

        {/* Field selector */}
        <FieldSelector
          fields={fields}
          selectedKeys={selectedKeys}
          onToggle={toggleField}
          onSelectAll={selectAll}
          onDeselectAll={deselectAll}
        />

        <Separator />

        {/* Preview toggle */}
        <button
          type="button"
          onClick={() => setShowPreview((s) => !s)}
          className="w-full flex items-center justify-between text-xs font-semibold text-gray-700 hover:text-gray-900 transition-colors cursor-pointer"
          disabled={loading || rows.length === 0}
        >
          <span className="flex items-center gap-1.5">
            Data Preview
            {rows.length > 0 && (
              <Badge
                variant="outline"
                className="text-[10px] bg-gray-50 text-gray-500 border-gray-200"
              >
                {rows.length} rows
              </Badge>
            )}
          </span>
          {showPreview ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {/* Preview table */}
        {showPreview && (
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <ExportPreview
              rows={rows}
              selectedKeys={selectedKeys}
              fields={fields}
              totalCount={recordCount}
            />
          </div>
        )}

        <Separator />

        {/* Export button */}
        <Button
          onClick={handleExport}
          disabled={
            loading ||
            exporting ||
            recordCount === 0 ||
            selectedKeys.length === 0
          }
          className={cn(
            "w-full h-11 text-sm font-bold gap-2 cursor-pointer",
            "bg-brand-600 hover:bg-brand-700 text-white shadow-xs"
          )}
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating File...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Export {recordCount} {title} as {exportFormat.toUpperCase()}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
