"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuthContext } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Clock,
  Building2,
  UserPlus,
  FileText,
  Sparkles,
  ArrowRight,
  Users,
  Heart,
  Package,
  Target,
  Plus,
  ArrowUpRight,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { ROUTES } from "@/constants";
import SystemTutorialModal from "@/components/tutorials/SystemTutorialModal";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useLanguage } from "@/context/LanguageContext";

function getGreeting(isSwahili: boolean): string {
  const hour = new Date().getHours();
  if (hour < 12) return isSwahili ? "Habari za asubuhi" : "Good morning";
  if (hour < 17) return isSwahili ? "Habari za mchana" : "Good afternoon";
  return isSwahili ? "Habari za jioni" : "Good evening";
}

function formatTodayDate(isSwahili: boolean): string {
  try {
    return new Date().toLocaleDateString(isSwahili ? "sw-TZ" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  } catch {
    return new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }
}

export default function WelcomeBanner() {
  const { user, profile, isManager, isSocialWorker } = useAuthContext();
  const { settings } = useCenterSettings();
  const { isSwahili, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<"all" | "children" | "health" | "stock">("all");
  const [showTutorialModal, setShowTutorialModal] = useState(false);

  const displayName = profile?.name || user?.displayName || user?.email?.split("@")[0] || "Staff";
  const firstName = displayName.split(" ")[0];
  const roleTitle = isManager
    ? (isSwahili ? "Meneja wa Kituo" : "Center Manager")
    : isSocialWorker
    ? (isSwahili ? "Afisa Ustawi wa Jamii" : "Senior Social Worker")
    : (isSwahili ? "Msaidizi wa Malezi" : "Care Staff");
  const centerName = settings?.centerName || "CareTrack Children's Center";
  const locationText = settings?.district && settings?.region
    ? `${settings.district}, ${settings.region}`
    : settings?.centerAddress
    ? settings.centerAddress.split(",")[0].trim()
    : "Tanzania";

  return (
    <div className="space-y-4">
      {/* Interactive System Tutorials Modal */}
      <SystemTutorialModal
        open={showTutorialModal}
        onOpenChange={setShowTutorialModal}
      />

      {/* Modern App Header Banner */}
      <div className="bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden">
        {/* Glow circles */}
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-20 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-bold tracking-wider uppercase backdrop-blur-md border border-white/20">
                <Shield className="w-3 h-3 inline mr-1" />
                {roleTitle}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold border border-white/30">
                {centerName}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-400/25 text-blue-100 text-[10px] font-medium border border-blue-400/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-blue-200" />
                PDPA 2022 Protected
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {getGreeting(isSwahili)}, {firstName}
            </h2>
            <p className="text-blue-100/90 text-xs sm:text-sm max-w-xl font-medium leading-relaxed">
              {isSwahili
                ? `Kusimamia watoto wanaoishi kituoni, kliniki za afya, na shughuli za kila siku za ustawi ${locationText}.`
                : `Managing resident children, health clinics, and daily welfare operations in ${locationText}.`}
            </p>

            {/* Quick Filter Chips */}
            <div className="flex items-center gap-2 pt-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: "all", label: isSwahili ? "Muhtasari" : "Overview", count: isSwahili ? "Watoto 50+" : "50+ Kids" },
                { id: "children", label: isSwahili ? "Wanaoishi Kituoni" : "Residents", count: "54" },
                { id: "health", label: isSwahili ? "Kliniki" : "Clinic Logs", count: "24" },
                { id: "stock", label: isSwahili ? "Stoo" : "Pantry", count: isSwahili ? "Bidhaa 11" : "11 Items" },
              ].map((chip) => (
                <button
                  key={chip.id}
                  onClick={() => setActiveFilter(chip.id as any)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer select-none flex items-center gap-1 shrink-0 ${
                    activeFilter === chip.id
                      ? "bg-white text-slate-900 shadow-md scale-105"
                      : "bg-white/10 text-white/80 hover:bg-white/20 border border-white/10"
                  }`}
                >
                  <span>{chip.label}</span>
                  <span className={`text-[10px] opacity-75 font-normal`}>({chip.count})</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2.5 shrink-0">
            <div className="flex items-center gap-2 text-blue-100 bg-white/10 px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/15">
              <Clock className="w-4 h-4 text-blue-200" />
              <span className="text-xs font-bold">{formatTodayDate(isSwahili)}</span>
            </div>

            {/* Quick Tutorials Launch Button */}
            <Button
              onClick={() => setShowTutorialModal(true)}
              size="sm"
              className="bg-white text-slate-900 hover:bg-blue-50 font-extrabold text-xs shadow-md rounded-xl gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              {isSwahili ? "Mwongozo wa Mfumo" : "System Tutorials"}
            </Button>
          </div>
        </div>
      </div>

      {/* Modern Bento Quick Widgets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Widget 1: Child Welfare & Registry */}
        <Link
          href={ROUTES.CHILDREN}
          className="group relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between h-32 active:scale-98"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Users className="w-4 h-4 text-white" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-xs text-blue-100 font-semibold">{isSwahili ? "Watoto 50+ Kituoni" : "50+ Residents"}</p>
            <h3 className="text-sm font-extrabold text-white">{isSwahili ? "Wasifu wa Watoto" : "Children Profiles"}</h3>
          </div>
        </Link>

        {/* Widget 2: Healthcare Clinic */}
        <Link
          href={ROUTES.HEALTHCARE}
          className="group relative bg-gradient-to-br from-rose-600 to-pink-700 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between h-32 active:scale-98"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-xs text-pink-100 font-semibold">{isSwahili ? "Kliniki ya Watoto" : "Pediatric Clinic"}</p>
            <h3 className="text-sm font-extrabold text-white">{isSwahili ? "Rekodi za Afya" : "Health Records"}</h3>
          </div>
        </Link>

        {/* Widget 3: Consumables Pantry */}
        <Link
          href={ROUTES.STOCK}
          className="group relative bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between h-32 active:scale-98"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Package className="w-4 h-4 text-white" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-xs text-amber-100 font-semibold">{isSwahili ? "Stoo na Mahitaji" : "Pantry & Stock"}</p>
            <h3 className="text-sm font-extrabold text-white">{isSwahili ? "Akiba ya Vyakula" : "Food Supplies"}</h3>
          </div>
        </Link>

        {/* Widget 4: Official PDF Reports */}
        <Link
          href={ROUTES.REPORTS}
          className="group relative bg-gradient-to-br from-purple-600 to-violet-800 rounded-2xl p-4 text-white shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between h-32 active:scale-98"
        >
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-xs text-purple-100 font-semibold">{isSwahili ? "Ripoti za PDF" : "Print-Ready PDF"}</p>
            <h3 className="text-sm font-extrabold text-white">{isSwahili ? "Muundo wa Ripoti" : "Report Designer"}</h3>
          </div>
        </Link>
      </div>
    </div>
  );
}
