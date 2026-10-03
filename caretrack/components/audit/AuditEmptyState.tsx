"use client";

import { ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";

interface AuditEmptyStateProps {
  filtered: boolean;
  onReset?: () => void;
}

export default function AuditEmptyState({
  filtered,
  onReset,
}: AuditEmptyStateProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center flex flex-col items-center justify-center space-y-3">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-1">
        <ShieldCheck className="w-7 h-7" />
      </div>

      <h3 className="text-base font-bold text-gray-900">
        {filtered
          ? t("audit_empty_match_title", "No Matching Audit Logs")
          : t("audit_empty_all_title", "No Audit Logs Yet")}
      </h3>

      <p className="text-xs text-muted-foreground max-w-md">
        {filtered
          ? t(
              "audit_empty_match_desc",
              "No system actions matched your selected filters. Try broadening your date range or search query."
            )
          : t(
              "audit_empty_all_desc",
              "System actions such as adding children, updating staff, creating accounts, or logging in will automatically be recorded here."
            )}
      </p>

      {filtered && onReset && (
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="mt-2 text-xs font-semibold cursor-pointer border-blue-200 text-blue-700 hover:bg-blue-50"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          {t("audit_clear_filters", "Clear Filters")}
        </Button>
      )}
    </div>
  );
}
