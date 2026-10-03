"use client";

import { useState } from "react";
import {
  Download,
  Users,
  UserCircle,
  FileText,
  Sparkles,
  ShieldCheck,
  Building2,
  FileCheck,
  Loader2,
  CheckCircle2,
  Heart,
  Globe,
  MapPin,
  Phone,
  Mail,
  FileSpreadsheet,
  Lock,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import ExportCard from "./ExportCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { downloadCenterDossier } from "@/lib/export/centerDocumentExporter";
import { getDocs, collection } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { COLLECTIONS } from "@/constants";
import { Child, StaffProfile, ConsumableItem } from "@/types";

import { useLanguage } from "@/context/LanguageContext";

export default function DataExportPage() {
  const { settings } = useCenterSettings();
  const { t, isSwahili } = useLanguage();
  const [exportingDossier, setExportingDossier] = useState(false);

  const handleDownloadDossier = async () => {
    setExportingDossier(true);
    const centerTitle = settings?.centerName || "CareTrack";
    const toastId = toast.loading(
      isSwahili
        ? `Inazalisha Nyaraka Rasmi za ${centerTitle}...`
        : `Generating Official ${centerTitle} Dossier...`
    );

    try {
      // Fetch children, staff, and stock
      const childrenSnap = await getDocs(collection(db, COLLECTIONS.CHILDREN));
      const staffSnap = await getDocs(collection(db, COLLECTIONS.STAFF));
      const stockSnap = await getDocs(collection(db, COLLECTIONS.INVENTORY));

      const children = childrenSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Child[];
      const staff = staffSnap.docs.map(d => ({ id: d.id, ...d.data() })) as StaffProfile[];
      const stock = stockSnap.docs.map(d => ({ id: d.id, ...d.data() })) as ConsumableItem[];

      const cleanFileName = centerTitle.replace(/[^a-zA-Z0-9]/g, "_");
      await downloadCenterDossier({
        settings,
        children,
        staff,
        stock,
        generatedBy: isSwahili ? "Uongozi wa Kituo" : "Center Management",
      }, `${cleanFileName}_Executive_Dossier_${new Date().toISOString().slice(0, 10)}`);

      toast.success(
        isSwahili
          ? "Nyaraka Rasmi za Kituo zimezalishwa na kupakuliwa!"
          : "Official Center Dossier generated & downloaded!",
        {
          id: toastId,
          description: isSwahili
            ? "Inajumuisha kichwa cha barua cha kituo, viongozi, dira, dhima, orodha ya watoto, wafanyakazi, na stoo."
            : "Includes official letterhead, leadership details, mission, vision, children, staff, and stock tables.",
        }
      );
    } catch (err) {
      const e = err as Error;
      toast.error(
        isSwahili
          ? `Imeshindwa kuzalisha nyaraka: ${e.message}`
          : `Failed to generate dossier: ${e.message}`,
        { id: toastId }
      );
    } finally {
      setExportingDossier(false);
    }
  };

  return (
    <div className="space-y-8 pb-14">
      {/* Page Header */}
      <PageHeader
        title={t("export_title", "Data Backup & Export")}
        description={t(
          "export_subtitle",
          "Export system records as styled Excel spreadsheets, CSV data, or Official Center Document Dossiers for government compliance, board reviews, and donor briefs."
        )}
        icon={Download}
      />

      {/* Official Center Document Format Banner & Generator */}
      <Card className="border border-blue-300 shadow-md bg-gradient-to-br from-blue-900 via-blue-950 to-slate-950 text-white overflow-hidden relative">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #60A5FA 1px, transparent 0)`,
            backgroundSize: "20px 20px",
          }}
        />
        <CardContent className="p-6 relative space-y-5">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-white/20 hover:bg-white/30 text-white border-white/30 text-[10px] font-bold">
                  {t("export_dossier_badge", "Official Center Document Format")}
                </Badge>
                <Badge className="bg-blue-500 text-white border-none text-[10px] font-bold">
                  {t("export_dossier_compliance", "Compliance Ready")}
                </Badge>
              </div>

              <h2 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
                <Building2 className="w-6 h-6 text-blue-300" />
                {settings?.centerName || "CareTrack"} — {t("export_dossier_title", "Official Dossier")}
              </h2>

              <p className="text-xs text-blue-100/90 leading-relaxed">
                {t(
                  "export_dossier_desc",
                  "Generates a comprehensive executive document formatted with official letterhead, leadership details, mission, vision, leadership roster, full child admissions registry, staff contracts, and pantry stock."
                )}
              </p>

              {/* Verified details strip */}
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 pt-1 text-[11px] text-blue-200">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-300" />
                  {settings?.centerAddress || "Tanzania"}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-blue-300" />
                  {settings?.centerPhone || "+255 754 711 218"}
                </span>
                {settings?.centerEmail && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-blue-300" />
                    {settings.centerEmail}
                  </span>
                )}
                {settings?.website && (
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-blue-300" />
                    {settings.website.replace(/^https?:\/\//, "")}
                  </span>
                )}
              </div>
            </div>

            <Button
              onClick={handleDownloadDossier}
              disabled={exportingDossier}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs h-11 px-5 gap-2 shadow-lg shrink-0 transition-transform active:scale-95 cursor-pointer"
            >
              {exportingDossier ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  {t("export_dossier_loading", "Building Official Dossier…")}
                </>
              ) : (
                <>
                  <FileCheck className="w-4.5 h-4.5 text-white" />
                  {t("export_dossier_btn", "Export Official Center Dossier (.doc / .html)")}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-600/5 via-indigo-600/5 to-blue-600/5 p-5">
        <div
          className="absolute inset-0 opacity-30"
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
              {t("export_secure_title", "Secure Client-Side Export")}
              <span className="text-[10px] font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                {t("export_secure_instant", "Instant")}
              </span>
            </p>
            <p className="text-xs text-blue-800/80 leading-relaxed max-w-2xl">
              {t(
                "export_secure_desc",
                "All files are generated directly on your device from live Firestore data. Choose between Excel (.xlsx) with styled headers, Universal CSV, or Official Document (.doc) format with full center descriptions."
              )}
            </p>
          </div>
        </div>
      </div>

      {/* What you'll get strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: t("export_strip_doc_title", "Document Format"),
            desc: t("export_strip_doc_desc", "Official letterhead & center info"),
            icon: FileText,
          },
          {
            label: t("export_strip_excel_title", "Styled Excel"),
            desc: t("export_strip_excel_desc", "Colored headers & auto-widths"),
            icon: FileSpreadsheet,
          },
          {
            label: t("export_strip_csv_title", "Universal CSV"),
            desc: t("export_strip_csv_desc", "Google Sheets & Numbers ready"),
            icon: Globe,
          },
          {
            label: t("export_strip_audit_title", "Full Audit Trail"),
            desc: t("export_strip_audit_desc", "Every export logged for compliance"),
            icon: Lock,
          },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.label}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-gray-100 shadow-xs"
            >
              <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-gray-800">{f.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{f.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Section heading */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-blue-600" />
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
          {t("export_modules_heading", "Module-Specific Exports")}
        </h2>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Export Cards */}
      <div className="space-y-5">
        <ExportCard
          type="children"
          title={t("export_card_children_title", "Children Profiles")}
          description={t(
            "export_card_children_desc",
            "Export comprehensive child records including admission details, age, status, birthplaces, and life story backgrounds."
          )}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          accentColor="blue"
        />

        <ExportCard
          type="staff"
          title={t("export_card_staff_title", "Staff & Governance Records")}
          description={t(
            "export_card_staff_desc",
            "Export registered staff profiles, contact information, duty stations, contract IDs, and employment roles."
          )}
          icon={UserCircle}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          accentColor="blue"
        />

        <ExportCard
          type="reports"
          title={t("export_card_reports_title", "Generated Reports & Compliance Logs")}
          description={t(
            "export_card_reports_desc",
            "Export metadata logs of all completed statutory reports, donor summaries, and drafts."
          )}
          icon={FileText}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          accentColor="blue"
        />
      </div>
    </div>
  );
}
