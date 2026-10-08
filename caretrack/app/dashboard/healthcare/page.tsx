"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Heart,
  Search,
  Calendar,
  Activity,
  AlertCircle,
  Stethoscope,
  Pill,
  Clock,
  User,
  ChevronRight,
  Loader2,
  Users,
  Building2,
  Thermometer,
  Scale,
} from "lucide-react";
import { MedicalRecord } from "@/types";
import { getMedicalRecords } from "@/lib/firebase/healthcare";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { useLanguage } from "@/context/LanguageContext";
import { useAuthContext } from "@/context/AuthContext";
import DemoReadOnlyNotice from "@/components/demo/DemoReadOnlyNotice";

export default function HealthcarePage() {
  const { t, isSwahili } = useLanguage();
  const { isDemo } = useAuthContext();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      // Guest preview: static sample records, never Firestore.
      if (isDemo) {
        const { DEMO_MOCK_MEDICAL_RECORDS } = await import("@/lib/demo/mockExtra");
        setRecords(DEMO_MOCK_MEDICAL_RECORDS);
        return;
      }
      const recs = await getMedicalRecords(undefined, 200);
      setRecords(recs);
    } catch {
      toast.error("Failed to load medical records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemo]);

  const filteredRecords = records.filter((r) => {
    return (
      (r.childName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.facilityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.diagnosis || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const followUpCount = records.filter((r) => r.status === "scheduled_followup").length;
  const totalVisitsThisMonth = records.length;

  return (
    <div className="space-y-6 animate-fade-in-down">
      {isDemo && <DemoReadOnlyNotice />}
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">{t("health_page_title")}</h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
              {t("health_page_badge")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("health_page_desc")}
          </p>
        </div>

        <Link href={ROUTES.CHILDREN}>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
            <Users className="w-4 h-4 mr-2" />
            {t("health_btn_children")}
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/50">
          <p className="text-xs font-semibold text-blue-700 uppercase">{t("health_kpi_total_visits")}</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{records.length}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("health_kpi_total_sub")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-amber-50/50">
          <p className="text-xs font-semibold text-amber-700 uppercase">{t("health_kpi_followups")}</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{followUpCount}</p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("health_kpi_followups_sub")}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/40">
          <p className="text-xs font-semibold text-blue-700 uppercase">{isSwahili ? "Waliopona" : "Recoveries"}</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {records.filter((r) => r.status === "recovered").length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{isSwahili ? "Matibabu yaliyokamilika" : "Completed treatments"}</p>
        </Card>
        <Card className="border shadow-sm p-4 bg-gradient-to-br from-white to-blue-50/30">
          <p className="text-xs font-semibold text-blue-800 uppercase">{isSwahili ? "Bima ya Afya" : "Health Coverage"}</p>
          <p className="text-2xl font-bold text-blue-950 mt-1">100% NHIF</p>
          <p className="text-[11px] text-muted-foreground mt-1">{isSwahili ? "Bima ya NHIF inafanya kazi" : "Active health scheme"}</p>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          placeholder={t("health_search_placeholder")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-10"
        />
      </div>

      {/* Records List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card className="p-12 text-center border-dashed rounded-2xl space-y-3">
          <Heart className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-800">
            {isSwahili ? "Hakuna Kumbukumbu za Matibabu Zilizopatikana" : "No Medical Records Found"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {searchQuery
              ? (isSwahili ? "Jaribu kurekebisha maneno ya utafutaji." : "Try adjusting your search terms.")
              : (isSwahili ? "Bado hakuna uchunguzi wa kimatibabu uliorekodiwa kituoni." : "No medical visits or clinic examinations have been logged yet.")}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredRecords.map((record) => (
            <Card key={record.id} className="border shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <CardHeader className="pb-3 border-b bg-gray-50/40">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <Link
                      href={`${ROUTES.CHILDREN}/${record.childId}`}
                      className="text-base font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1.5"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      {record.childName || (isSwahili ? "Mtoto" : "Child")}
                    </Link>
                    <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                      {record.reason}
                    </h3>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[10px] uppercase font-semibold shrink-0 ${
                      record.status === "recovered"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {record.status === "recovered" ? t("status_recovered") : t("status_followup")}
                  </Badge>
                </div>
                <CardDescription className="text-xs text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-gray-500" /> {record.facilityName}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-500" /> {formatDate(record.visitDate)}</span>
                </CardDescription>
              </CardHeader>

              <CardContent className="p-5 space-y-3 flex-1">
                {record.diagnosis && (
                  <p className="text-xs text-gray-800">
                    <strong>{isSwahili ? "Utambuzi:" : "Diagnosis:"}</strong> {record.diagnosis}
                  </p>
                )}

                {/* Vitals Summary */}
                <div className="flex items-center gap-4 text-xs text-gray-600 p-2.5 bg-gray-50 rounded-lg border">
                  <span className="inline-flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-orange-500" /> {t("health_temp")}: <strong>{record.temperature ? `${record.temperature}°C` : "—"}</strong></span>
                  <span className="inline-flex items-center gap-1"><Scale className="w-3.5 h-3.5 text-blue-500" /> {t("health_weight")}: <strong>{record.weight ? `${record.weight}kg` : "—"}</strong></span>
                  {record.bloodPressure && <span className="inline-flex items-center gap-1"><Stethoscope className="w-3.5 h-3.5 text-blue-600" /> {t("health_bp")}: <strong>{record.bloodPressure}</strong></span>}
                </div>

                {record.prescriptions && record.prescriptions.length > 0 && (
                  <div className="text-xs text-gray-700 pt-1">
                    <span className="font-semibold text-blue-800 flex items-center gap-1">
                      <Pill className="w-3.5 h-3.5 text-blue-600" /> {t("health_medications")}:
                    </span>
                    <p className="text-muted-foreground mt-0.5">
                      {record.prescriptions.map((p) => `${p.medication} (${p.dosage})`).join(", ")}
                    </p>
                  </div>
                )}
              </CardContent>

              <div className="p-4 border-t bg-gray-50/60 flex items-center justify-between">
                {record.followUpDate ? (
                  <span className="text-xs text-amber-800 font-medium flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {isSwahili ? "Ufuatiliaji Unaofuata:" : "Next:"} {formatDate(record.followUpDate)}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">{isSwahili ? "Hakuna ufuatiliaji unaosubiriwa" : "No pending follow-up"}</span>
                )}

                <Link href={`${ROUTES.CHILDREN}/${record.childId}`}>
                  <Button variant="ghost" size="sm" className="text-xs text-blue-600 hover:text-blue-800 h-8">
                    {isSwahili ? "Tazama Mtoto" : "View Child"} <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
