"use client";

import {
  Baby,
  Users,
  FileText,
  BarChart3,
  Shield,
  Wifi,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WelcomeStepProps {
  managerName: string;
  onStart: () => void;
}

const FEATURES = [
  {
    icon: Baby,
    title: "Children Profiles",
    desc: "Complete profiles with health, education, and legal records",
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-100",
  },
  {
    icon: Users,
    title: "Staff Management",
    desc: "Manage your team with role-based access control",
    color: "text-purple-600",
    bg: "bg-purple-50 border-purple-100",
  },
  {
    icon: FileText,
    title: "Report Generation",
    desc: "Fill and export professional PDF monthly reports",
    color: "text-emerald-600",
    bg: "bg-emerald-50 border-emerald-100",
  },
  {
    icon: BarChart3,
    title: "AI Progress Summaries",
    desc: "Auto-generate child progress narratives with AI",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-100",
  },
  {
    icon: Wifi,
    title: "Works Offline",
    desc: "View data and queue changes without internet",
    color: "text-teal-600",
    bg: "bg-teal-50 border-teal-100",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    desc: "Role-based access, audit logs, and encrypted storage",
    color: "text-red-600",
    bg: "bg-red-50 border-red-100",
  },
];

export default function WelcomeStep({
  managerName,
  onStart,
}: WelcomeStepProps) {
  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-700">
          Hello,{" "}
          <strong className="text-brand-700">
            {managerName || "Manager"}
          </strong>
          !
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Let&apos;s take 3 minutes to set up CareTrack for your center.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className={cn(
                "flex items-start gap-2.5 p-3 rounded-xl border",
                feature.bg
              )}
            >
              <div className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                <Icon className={cn("w-3.5 h-3.5", feature.color)} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">
                  {feature.title}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">
                  {feature.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 p-3 bg-brand-50 border border-brand-200 rounded-xl">
        <Clock className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />
        <p className="text-xs text-brand-800 font-medium">
          Setup takes under 5 minutes · All steps are optional & editable later
        </p>
      </div>

      <Button
        onClick={onStart}
        className="w-full h-11 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-sm"
      >
        Let&apos;s Get Started →
      </Button>
    </div>
  );
}
