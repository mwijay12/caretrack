"use client";

import FieldWorkDesk from "@/components/field-work/FieldWorkDesk";
import { useLanguage } from "@/context/LanguageContext";

export default function FieldWorkPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("fw_title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t("fw_subtitle")}
          </p>
        </div>
      </div>

      <FieldWorkDesk />
    </div>
  );
}
