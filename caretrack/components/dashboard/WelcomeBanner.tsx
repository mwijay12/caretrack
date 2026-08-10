"use client";

import Link from "next/link";
import { useAuthContext } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  Building2,
  UserPlus,
  FileText,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { ROUTES } from "@/constants";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatTodayDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function WelcomeBanner() {
  const { profile, isManager } = useAuthContext();
  const firstName = profile?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-blue-700 rounded-xl p-6 text-white shadow-md relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge
                variant="secondary"
                className="bg-brand-500/80 text-white border-brand-400/50 text-xs backdrop-blur-sm"
              >
                <Shield className="w-3 h-3 mr-1" />
                {isManager ? "Manager Portal" : "Assistant Portal"}
              </Badge>
              <Badge
                variant="outline"
                className="bg-emerald-500/20 text-emerald-200 border-emerald-400/40 text-[10px]"
              >
                <Sparkles className="w-2.5 h-2.5 mr-1" />
                System Active
              </Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              {getGreeting()}, {firstName} 👋
            </h2>
            <p className="text-brand-100 text-sm max-w-xl">
              {isManager
                ? "Welcome to CareTrack. You have full access to manage center records, children profiles, staff, accounts, and official reports."
                : "Welcome to CareTrack. You can view center records, update children information, and complete monthly reports."}
            </p>
          </div>

          <div className="flex items-center gap-2 text-brand-200 shrink-0 self-start sm:self-auto bg-black/10 px-3 py-1.5 rounded-lg backdrop-blur-sm border border-white/10">
            <Clock className="w-4 h-4 text-brand-300" />
            <span className="text-xs font-medium">{formatTodayDate()}</span>
          </div>
        </div>
      </div>

      {/* Quick Onboarding Guide Card */}
      {isManager && (
        <div className="bg-blue-50/80 border border-blue-200/80 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                🚀
              </div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                Getting Started Onboarding Guide
              </h3>
            </div>
            <span className="text-[11px] text-brand-700 font-medium">
              CareTrack Setup Steps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Step 1 */}
            <Link
              href={ROUTES.SETTINGS}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-gray-200 hover:border-brand-300 hover:shadow-sm transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-800 group-hover:text-brand-600 transition-colors flex items-center gap-1">
                  1. Center Setup
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Set center logo & address
                </p>
              </div>
            </Link>

            {/* Step 2 */}
            <Link
              href={`${ROUTES.CHILDREN}`}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-gray-200 hover:border-brand-300 hover:shadow-sm transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <UserPlus className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-800 group-hover:text-brand-600 transition-colors flex items-center gap-1">
                  2. Add Children
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Register children profiles
                </p>
              </div>
            </Link>

            {/* Step 3 */}
            <Link
              href={ROUTES.REPORTS}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-gray-200 hover:border-brand-300 hover:shadow-sm transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-800 group-hover:text-brand-600 transition-colors flex items-center gap-1">
                  3. Generate Reports
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Fill & export DOCX/PDF
                </p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
