"use client";

import { useState } from "react";
import { Calendar, Globe, Info, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useLanguage } from "@/context/LanguageContext";
import OnboardingRevisitButton from "@/components/onboarding/OnboardingRevisitButton";

export default function SystemPreferencesTab() {
  const { settings, save, saving } = useCenterSettings();
  const { language, setLanguage, isSwahili, t } = useLanguage();
  const [dateFormat, setDateFormat] = useState<"DD/MM/YYYY" | "MM/DD/YYYY">(
    settings?.dateFormat || "DD/MM/YYYY"
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Auto-detected browser timezone
  const timezone =
    typeof window !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : "UTC";

  const handleSave = async () => {
    setSaveSuccess(false);
    const ok = await save({ dateFormat, language });
    if (ok) {
      setSaveSuccess(true);
      toast.success(t("sys_pref_saved_toast", "System preferences updated!"));
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* ── 1. System Language & Localization ── */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600" />
              {t("sys_pref_lang_title", "System Language & Localization")}
            </CardTitle>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs font-semibold">
              {isSwahili ? "Kiswahili Kinatumika" : "English Active"}
            </Badge>
          </div>
          <CardDescription className="text-xs text-muted-foreground">
            {t(
              "sys_pref_lang_desc",
              "Switch the application language between English and Kiswahili instantly."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">
              {t("sys_pref_lang_label", "Active System Language")}
            </Label>
            <Select
              value={language}
              onValueChange={(val: "en" | "sw") => {
                setLanguage(val);
                toast.success(
                  val === "sw"
                    ? "Lugha imebadilishwa kuwa Kiswahili"
                    : "Language changed to English"
                );
              }}
            >
              <SelectTrigger className="w-full sm:w-72 h-10 bg-white">
                <SelectValue placeholder="Select Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sw" className="cursor-pointer">
                  Kiswahili (Swahili)
                </SelectItem>
                <SelectItem value="en" className="cursor-pointer">
                  English (Kiingereza)
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {isSwahili
                ? "Menyu, fomu, taarifa za mfumo na ripoti zitatumia Kiswahili."
                : "Navigation, forms, alerts, and system reports will display in English."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ── 2. Date & Time Preferences ── */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-500" />
            {t("sys_pref_date_title", "Date & Format Settings")}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {t(
              "sys_pref_date_desc",
              "Configure how dates and timestamps are formatted across the system."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Date format select */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700">
              {t("sys_pref_date_format", "Date Format")}
            </Label>
            <Select
              value={dateFormat}
              onValueChange={(val) =>
                setDateFormat(val as "DD/MM/YYYY" | "MM/DD/YYYY")
              }
            >
              <SelectTrigger className="w-full sm:w-64 h-10 bg-white">
                <SelectValue placeholder="Select date format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DD/MM/YYYY">
                  DD/MM/YYYY (e.g. 15/01/2025)
                </SelectItem>
                <SelectItem value="MM/DD/YYYY">
                  MM/DD/YYYY (e.g. 01/15/2025)
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {isSwahili
                ? "Inatumika kwenye jedwali za ripoti, wasifu wa watoto, na wafanyakazi."
                : "Applied to report tables, child records, and staff profiles."}
            </p>
          </div>

          {/* Timezone display */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
              {t("sys_pref_timezone", "Detected Timezone")}
              <Badge
                variant="outline"
                className="text-[10px] text-gray-500 border-gray-200"
              >
                Auto-detected
              </Badge>
            </Label>
            <p className="text-sm font-mono text-gray-800 bg-gray-50 px-3 py-2 rounded-md border border-gray-200 w-fit">
              {timezone}
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold h-10 px-6 mt-2 cursor-pointer"
          >
            {saving ? (
              t("action_saving", "Saving...")
            ) : saveSuccess ? (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {t("action_saved", "Saved!")}
              </div>
            ) : (
              t("sys_pref_save_btn", "Save Preferences")
            )}
          </Button>
        </CardContent>
      </Card>

      {/* ── 3. System Environment & Engine Specifications (Next.js 16 & Tech Stack) ── */}
      <Card className="border border-blue-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50/60 to-white pb-4 border-b border-blue-100">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              {t("sys_engine_title", "System Environment & Engine Specifications")}
            </CardTitle>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs font-bold">
              Next.js 16 (Turbopack)
            </Badge>
          </div>
          <CardDescription className="text-xs text-muted-foreground">
            {t(
              "sys_engine_desc",
              "Runtime framework, build engine, and data protection governance architecture."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3 rounded-xl bg-gray-50/80 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                {isSwahili ? "Mfumo wa Wavuti (Framework)" : "Web Framework"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-bold text-gray-900">Next.js 16.2.10</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Turbopack Engine
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50/80 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                {isSwahili ? "Injini ya Muonekano (Frontend Runtime)" : "Frontend Runtime"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-bold text-gray-900">React 19.0.0</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Server Components
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50/80 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                {isSwahili ? "Toleo la Mfumo (Platform Release)" : "Platform Release"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-bold text-gray-900">CareTrack Enterprise v2.0.0</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Bilingual &amp; PDPC
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50/80 border border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                {isSwahili ? "Hifadhidata ya Wingu (Database Architecture)" : "Database Architecture"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-bold text-gray-900">Cloud Firestore</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Distributed NoSQL
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-start gap-3">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-900">
                  {isSwahili
                    ? "Uzingatiaji wa Sheria ya PDPC 2022 (Tanzania)"
                    : "Tanzania PDPC Act 2022 Data Protection Compliance"}
                </p>
                <p className="text-xs text-blue-700 mt-0.5">
                  {isSwahili
                    ? "Mfumo umewezeshwa kubadili lugha papo hapo kati ya Kiswahili na Kiingereza kulingana na matakwa ya kisheria."
                    : "Instant bilingual switching enabled with cryptographic audit logging and role-based access control."}
                </p>
              </div>
            </div>

            <OnboardingRevisitButton />
          </div>

          {/* ── Altraware Technologies Corporate Credits ── */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-900 to-indigo-950 text-white shadow-sm border border-blue-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-tight text-white">
                    Altraware Technologies
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30">
                    Official Engineering Suite
                  </span>
                </div>
                <p className="text-xs text-blue-200/80 mt-1">
                  CareTrack Enterprise System Architecture, Offline Resilience &amp; Regulatory Compliance
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs shrink-0">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-bold text-white">David Erick Mwijage</p>
                  <p className="text-[10px] text-blue-300">Product Owner &amp; Technical Lead</p>
                </div>
                <div className="h-6 w-px bg-blue-700/60 hidden sm:block" />
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-bold text-white">Clemence Ngunda</p>
                  <p className="text-[10px] text-blue-300">Commercial Lead &amp; Operations</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
