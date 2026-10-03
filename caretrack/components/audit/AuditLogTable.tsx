"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuditLogEntry from "./AuditLogEntry";
import { AuditLogEntry as AuditLogEntryType } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

interface AuditLogTableProps {
  entries: AuditLogEntryType[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  filteredCount: number;
}

export default function AuditLogTable({
  entries,
  currentPage,
  totalPages,
  onPageChange,
  filteredCount,
}: AuditLogTableProps) {
  const { t, isSwahili } = useLanguage();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
      {/* Table Header bar */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center justify-between">
        <span>{t("audit_table_title", "System Audit Trail")}</span>
        <span>
          {filteredCount} {t("audit_table_recorded_events", "Recorded Events")}
        </span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-100 min-h-[400px]">
        {entries.map((entry) => (
          <AuditLogEntry key={entry.id} entry={entry} />
        ))}
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {t("audit_page_info", "Page")}{" "}
            <span className="font-semibold text-gray-900">{currentPage}</span>{" "}
            {isSwahili ? "kati ya" : "of"}{" "}
            <span className="font-semibold text-gray-900">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="h-8 text-xs font-semibold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              {t("audit_btn_prev", "Previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="h-8 text-xs font-semibold cursor-pointer"
            >
              {t("audit_btn_next", "Next")}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
