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
            className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold h-10 px-6 mt-2 cursor-pointer"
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

      {/* ── 3. App Version Info & Onboarding Revisit ── */}
      <Card className="border shadow-sm">
        <CardContent className="p-4">
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-start gap-3">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-900">
                  CareTrack v2.0.0 (Feature Expansion &amp; Bilingual Support)
                </p>
                <p className="text-xs text-blue-700 mt-0.5">
                  {isSwahili
                    ? "Mfumo umewezeshwa kubadili lugha papo hapo kati ya Kiswahili na Kiingereza."
                    : "Full instant bilingual language switching enabled between English and Swahili."}
                </p>
              </div>
            </div>

            <OnboardingRevisitButton />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
