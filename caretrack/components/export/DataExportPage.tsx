"use client";

import { Download, Users, UserCircle, FileText, Info } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import ExportCard from "./ExportCard";

export default function DataExportPage() {
  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <PageHeader
        title="Data Backup & Export"
        description="Export system records as CSV or Excel spreadsheets for reporting, compliance, or offline backups."
        icon={Download}
      />

      {/* Info notice */}
      <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-blue-900">Client-Side Export:</span>{" "}
          All export files are generated instantly on your device from live Firestore data. Custom column selections are applied directly before file creation. Each export is automatically recorded in the system audit log.
        </div>
      </div>

      {/* Export Cards Grid */}
      <div className="space-y-6">
        {/* Children Export */}
        <ExportCard
          type="children"
          title="Children Profiles"
          description="Export comprehensive child records including admission details, age, status, and legal document counts."
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />

        {/* Staff Export */}
        <ExportCard
          type="staff"
          title="Staff Records"
          description="Export active and registered staff profiles, contact information, roles, and dates added."
          icon={UserCircle}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />

        {/* Reports Export */}
        <ExportCard
          type="reports"
          title="Generated Reports"
          description="Export metadata logs of all completed and draft reports generated across the system."
          icon={FileText}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
        />
      </div>
    </div>
  );
}
