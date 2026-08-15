"use client";

import { Download, Users, UserCircle, FileText, Sparkles, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import ExportCard from "./ExportCard";

export default function DataExportPage() {
  return (
    <div className="space-y-8 pb-14">
      {/* Page Header */}
      <PageHeader
        title="Data Backup & Export"
        description="Export system records as styled CSV or Excel spreadsheets for reporting, compliance, or offline backups."
        icon={Download}
      />

      {/* Info banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-600/5 via-indigo-600/5 to-blue-600/5 p-5">
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #3B82F6 1px, transparent 0)`,
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-blue-900 mb-1 flex items-center gap-2">
              Secure Client-Side Export
              <span className="text-[10px] font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                Instant
              </span>
            </p>
            <p className="text-xs text-blue-800/80 leading-relaxed max-w-2xl">
              All files are generated <strong>directly on your device</strong> from live Firestore data.
              Column selections are applied before file creation — nothing is sent to external servers.
              Every export is automatically recorded in the system audit log.
            </p>
          </div>
        </div>
      </div>

      {/* What you'll get strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Styled Headers", desc: "Bold blue column titles", emoji: "🎨" },
          { label: "Frozen Row", desc: "Header stays fixed in Excel", emoji: "📌" },
          { label: "Auto Widths", desc: "Columns sized to content", emoji: "↔️" },
          { label: "Branded Footer", desc: "Center name & date stamp", emoji: "🏷️" },
        ].map((f) => (
          <div key={f.label} className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-gray-100 shadow-xs">
            <span className="text-lg leading-none">{f.emoji}</span>
            <div>
              <p className="text-xs font-bold text-gray-800">{f.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Section heading */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-brand-600" />
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
          Available Exports
        </h2>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Export Cards */}
      <div className="space-y-5">
        <ExportCard
          type="children"
          title="Children Profiles"
          description="Export comprehensive child records including admission details, age, status, and legal document counts."
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          accentColor="emerald"
        />

        <ExportCard
          type="staff"
          title="Staff Records"
          description="Export active and registered staff profiles, contact information, roles, and dates added."
          icon={UserCircle}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          accentColor="purple"
        />

        <ExportCard
          type="reports"
          title="Generated Reports"
          description="Export metadata logs of all completed and draft reports generated across the system."
          icon={FileText}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
          accentColor="teal"
        />
      </div>
    </div>
  );
}
