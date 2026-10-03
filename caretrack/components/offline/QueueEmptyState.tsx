import { CheckCircle2, Wifi, Cloud } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface QueueEmptyStateProps {
  isOnline: boolean;
}

export default function QueueEmptyState({ isOnline }: QueueEmptyStateProps) {
  const { t, isSwahili } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative mb-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 border-2 border-blue-200 flex items-center justify-center shadow-sm">
          {isOnline ? (
            <Cloud className="w-8 h-8 text-blue-600" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-blue-600" />
          )}
        </div>
        {isOnline && (
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center">
            <Wifi className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      <h3 className="text-base font-bold text-gray-900 mb-1">
        {t("sync_empty_title")}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-4">
        {isOnline
          ? t("sync_empty_online_desc")
          : t("sync_empty_offline_desc")}
      </p>

      <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 font-medium">
        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
        <span>
          CareTrack {isSwahili ? "iko" : "is"} {isOnline ? t("sync_empty_badge_online") : t("sync_empty_badge_offline")}
        </span>
      </div>
    </div>
  );
}
