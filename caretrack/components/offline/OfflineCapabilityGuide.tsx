import {
  Wifi,
  WifiOff,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

const CAPABILITIES = {
  en: {
    works: [
      "View children profiles (from local cache)",
      "View staff directory",
      "Browse dashboard overview & stats",
      "Read timeline & education history",
      "View saved AI progress notes",
      "Browse exported reports & audit log",
    ],
    queued: [
      "Register new child profile",
      "Update existing child details",
      "Add new staff member",
      "Update staff profile",
    ],
    requires: [
      "Generate new AI progress summary",
      "Export CSV / Excel dataset",
      "Upload photos or legal documents",
      "Fill / export PDF report template",
      "Create new user accounts",
    ],
  },
  sw: {
    works: [
      "Tazama wasifu wa watoto (kutoka kumbukumbu ya kifaa)",
      "Tazama orodha ya wafanyakazi",
      "Vinjari muhtasari na takwimu za dashibodi",
      "Soma historia ya maisha na masomo",
      "Tazama ripoti na maelezo yaliyohifadhiwa",
      "Pitia ripoti na kumbukumbu za matukio",
    ],
    queued: [
      "Sajili mtoto mpya",
      "Sasisha taarifa za mtoto aliyepo",
      "Ongeza mfanyakazi mpya",
      "Sasisha wasifu wa mfanyakazi",
    ],
    requires: [
      "Zalisha muhtasari mpya wa AI mtandaoni",
      "Pakua mkusanyiko wa CSV / Excel",
      "Pakia picha au nyaraka za kisheria",
      "Jaza au zalisha ripoti za PDF",
      "Fungua akaunti mpya ya mtumiaji",
    ],
  },
};

function CapabilityRow({
  text,
  type,
}: {
  text: string;
  type: "works" | "queued" | "requires";
}) {
  const config = {
    works: {
      icon: CheckCircle2,
      color: "text-blue-600",
    },
    queued: {
      icon: Clock,
      color: "text-amber-600",
    },
    requires: {
      icon: XCircle,
      color: "text-red-500",
    },
  }[type];

  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2 py-1">
      <Icon className={cn("w-3.5 h-3.5 shrink-0", config.color)} />
      <span className="text-xs text-gray-700">{text}</span>
    </div>
  );
}

export default function OfflineCapabilityGuide() {
  const { t, isSwahili } = useLanguage();
  const caps = isSwahili ? CAPABILITIES.sw : CAPABILITIES.en;

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-blue-600" />
          {t("sync_guide_title")}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {t("sync_guide_desc")}
        </p>
      </CardHeader>

      <CardContent className="space-y-5 pt-4">
        {/* Works offline */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center">
              <CheckCircle2 className="w-2.5 h-2.5 text-blue-600" />
            </div>
            <p className="text-xs font-bold text-blue-800">
              {t("sync_guide_works_title")}
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {caps.works.map((item) => (
              <CapabilityRow key={item} text={item} type="works" />
            ))}
          </div>
        </div>

        {/* Queued offline */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock className="w-2.5 h-2.5 text-amber-600" />
            </div>
            <p className="text-xs font-bold text-amber-800">
              {t("sync_guide_queued_title")}
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {caps.queued.map((item) => (
              <CapabilityRow key={item} text={item} type="queued" />
            ))}
          </div>
        </div>

        {/* Requires online */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center">
              <Wifi className="w-2.5 h-2.5 text-red-500" />
            </div>
            <p className="text-xs font-bold text-red-700">
              {t("sync_guide_requires_title")}
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {caps.requires.map((item) => (
              <CapabilityRow key={item} text={item} type="requires" />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
