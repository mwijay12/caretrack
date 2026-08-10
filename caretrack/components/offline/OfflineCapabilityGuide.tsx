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

const CAPABILITIES = {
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
      color: "text-emerald-600",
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
  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-brand-600" />
          Offline Capabilities Matrix
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          CareTrack automatically handles network dropouts. Here is what is available when offline:
        </p>
      </CardHeader>

      <CardContent className="space-y-5 pt-4">
        {/* Works offline */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
            </div>
            <p className="text-xs font-bold text-emerald-800">
              Fully Available Offline (Cache)
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {CAPABILITIES.works.map((item) => (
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
              Queued Offline (Auto-syncs when online)
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {CAPABILITIES.queued.map((item) => (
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
              Requires Active Connection
            </p>
          </div>
          <div className="pl-6 space-y-0.5">
            {CAPABILITIES.requires.map((item) => (
              <CapabilityRow key={item} text={item} type="requires" />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
