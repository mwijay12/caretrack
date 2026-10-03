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
  Sparkles,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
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

import { useLanguage } from "@/context/LanguageContext";

interface ExportCardProps {
  type: ExportType;
  title: string;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  accentColor?: "emerald" | "purple" | "teal" | "blue";
}

const ACCENT_MAP = {
  emerald: {
    btn: "bg-blue-600 hover:bg-blue-700",
    header: "from-blue-50/50 to-white border-blue-100",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  purple: {
    btn: "bg-blue-600 hover:bg-blue-700",
    header: "from-blue-50/50 to-white border-blue-100",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  teal: {
    btn: "bg-blue-600 hover:bg-blue-700",
    header: "from-blue-50/50 to-white border-blue-100",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  blue: {
    btn: "bg-blue-600 hover:bg-blue-700",
    header: "from-blue-50/50 to-white border-blue-100",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

export default function ExportCard({
  type,
  title,
  description,
  icon: Icon,
  iconColor,
  iconBg,
  accentColor = "blue",
}: ExportCardProps) {
  const { t, isSwahili } = useLanguage();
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

  const accent = ACCENT_MAP[accentColor] || ACCENT_MAP.blue;

  const handleExport = async () => {
    if (selectedKeys.length === 0) {
      toast.error(t("export_card_select_hint", "Select at least one column above to enable export"));
      return;
    }
    if (recordCount === 0) {
      toast.error(
        isSwahili
          ? `Hakuna kumbukumbu za ${title} zilizopo kwa ajili ya kupakua.`
          : `No ${type} records available to export.`
      );
      return;
    }
    await exportNow();
    toast.success(
      isSwahili
        ? `Kumbukumbu ${recordCount} za ${title} zimepakuliwa kama ${exportFormat.toUpperCase()}!`
        : `${recordCount} ${type} records exported as ${exportFormat.toUpperCase()}!`,
      {
        description:
          exportFormat === "xlsx"
            ? isSwahili
              ? "Jedwali lenye mpangilio maalum wa rangi na vichwa vya habari"
              : "Styled spreadsheet with colored headers & auto widths"
            : isSwahili
            ? "Faili la CSV la jumla — linafunguka kwenye programu yoyote"
            : "Universal CSV — opens in any spreadsheet app",
      }
    );
  };

  const formatLastExport = (isoStr: string) => {
    try {
      return format(parseISO(isoStr), isSwahili ? "dd MMM yyyy 'saa' HH:mm" : "dd MMM yyyy 'at' HH:mm");
    } catch {
      return isoStr;
    }
  };

  return (
    <Card className="border border-gray-200/80 shadow-sm rounded-2xl overflow-hidden">
      {/* Colored header strip */}
      <div className={cn("px-5 pt-5 pb-4 bg-gradient-to-r border-b", accent.header)}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          {/* Icon + title */}
          <div className="flex items-center gap-3.5">
            <div
              className={cn(
                "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-white/50",
                iconBg
              )}
            >
              <Icon className={cn("w-5 h-5", iconColor)} />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-md">{description}</p>
            </div>
          </div>

          {/* Record count + refresh */}
          <div className="flex items-center gap-2">
            {loading ? (
              <Badge variant="outline" className="text-xs bg-gray-50 text-gray-400 border-gray-200 gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> {isSwahili ? "Inapakia..." : "Loading…"}
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className={cn("text-xs font-bold px-2.5", accent.badge)}
              >
                {recordCount} {t("export_card_records", "records")}
              </Badge>
            )}
            <button
              onClick={refresh}
              disabled={loading}
              title={isSwahili ? "Sasisha data" : "Refresh data"}
              className="p-1.5 rounded-lg hover:bg-white/70 transition-colors text-muted-foreground cursor-pointer"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            </button>
          </div>
        </div>

        {/* Last exported */}
        {lastExported && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-3 pt-3 border-t border-white/60">
            <Clock className="w-3 h-3" />
            <span>
              {t("export_card_last_exported", "Last exported")}: {formatLastExport(lastExported)}
            </span>
          </div>
        )}
      </div>

      <CardContent className="space-y-5 pt-5 pb-5">
        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <p className="text-xs text-red-700">{error}</p>
          </div>
        )}

        {/* Format selector */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            {t("export_card_format_label", "Export Format")}
          </p>
          <ExportFormatSelector value={exportFormat} onChange={setFormat} />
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
          className="w-full flex items-center justify-between text-xs font-bold text-gray-700 hover:text-gray-900 transition-colors cursor-pointer group"
          disabled={loading || rows.length === 0}
        >
          <span className="flex items-center gap-1.5">
            {t("export_card_preview_btn", "Data Preview")}
            {rows.length > 0 && (
              <Badge
                variant="outline"
                className="text-[10px] bg-gray-50 text-gray-500 border-gray-200 font-normal"
              >
                {rows.length} {isSwahili ? "mistari" : "rows"}
              </Badge>
            )}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground group-hover:text-gray-600">
            {showPreview ? (
              <>
                {isSwahili ? "Ficha" : "Hide"} <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                {isSwahili ? "Onyesha" : "Show"} <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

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
          disabled={loading || exporting || recordCount === 0 || selectedKeys.length === 0}
          className={cn(
            "w-full h-12 text-sm font-bold gap-2 cursor-pointer text-white shadow-sm transition-all",
            accent.btn
          )}
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {t("export_card_generating", "Generating")} {exportFormat.toUpperCase()}…
              </span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span className="sm:hidden">
                {t("export_card_btn_now", "Export")} {exportFormat.toUpperCase()} ({recordCount})
              </span>
              <span className="hidden sm:inline">
                {t("export_card_btn_now", "Export")} {recordCount} {title} ({exportFormat.toUpperCase()})
              </span>
            </>
          )}
        </Button>

        {/* Column selection hint */}
        {selectedKeys.length === 0 && !loading && (
          <p className="text-xs text-center text-amber-600 flex items-center justify-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />{" "}
            {t("export_card_select_hint", "Select at least one column above to enable export")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
