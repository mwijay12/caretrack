"use client";

import { ShieldCheck, Info } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import AuditLogFilters from "./AuditLogFilters";
import AuditLogTable from "./AuditLogTable";
import AuditLogSkeleton from "./AuditLogSkeleton";
import AuditEmptyState from "./AuditEmptyState";
import { useAuditLog } from "@/hooks/useAuditLog";
import { exportAuditLogsAsCSV } from "@/lib/audit/auditHelpers";
import { AUDIT_RETENTION_DAYS } from "@/constants";
import { useLanguage } from "@/context/LanguageContext";

export default function AuditLogPage() {
  const { t, isSwahili } = useLanguage();
  const {
    entries,
    allEntries,
    loading,
    error,
    filters,
    setFilter,
    resetFilters,
    currentPage,
    totalPages,
    goToPage,
    refresh,
    uniqueActors,
    totalCount,
    filteredCount,
  } = useAuditLog();

  const handleExportCSV = () => {
    exportAuditLogsAsCSV(allEntries);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={t("audit_title", "System Audit Log")}
        description={t("audit_subtitle", "Comprehensive audit trail of all security, child, staff, account, and report activities.")}
        icon={ShieldCheck}
      />

      {/* Retention Notice Banner */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-blue-900">
            {t("audit_retention_notice_title", "Log Retention Policy")}:
          </span>{" "}
          {isSwahili ? (
            <>
              Kumbukumbu za matukio huhifadhiwa salama kwa <strong>siku {AUDIT_RETENTION_DAYS}</strong> kwa ajili ya usalama na uwajibikaji wa kituo. Vitendo hurekodiwa moja kwa moja na haviwezi kufutwa au kubadilishwa.
            </>
          ) : (
            <>
              Audit logs are securely stored for <strong>{AUDIT_RETENTION_DAYS} days</strong> for security compliance and center accountability. Actions are recorded in real-time and cannot be altered or deleted.
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <AuditLogFilters
        filters={filters}
        onFilterChange={setFilter}
        onReset={resetFilters}
        onRefresh={refresh}
        onExportCSV={handleExportCSV}
        uniqueActors={uniqueActors}
        loading={loading}
        filteredCount={filteredCount}
        totalCount={totalCount}
      />

      {/* Content */}
      {loading ? (
        <AuditLogSkeleton />
      ) : error ? (
        <div className="bg-red-50 border border-red-200 p-6 rounded-xl text-center text-xs text-red-700">
          <p className="font-bold text-sm mb-1">Failed to load audit logs</p>
          <p>{error}</p>
        </div>
      ) : entries.length === 0 ? (
        <AuditEmptyState
          filtered={
            filters.searchQuery !== "" ||
            filters.category !== "all" ||
            filters.dateRange !== "all" ||
            filters.actorId !== ""
          }
          onReset={resetFilters}
        />
      ) : (
        <AuditLogTable
          entries={entries}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={goToPage}
          filteredCount={filteredCount}
        />
      )}
    </div>
  );
}
