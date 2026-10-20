"use client";

import { useState } from "react";
import {
  Sparkles,
  Database,
  ShieldCheck,
  PhoneCall,
  Mail,
  ExternalLink,
  ChevronRight,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { CONTACT_EMAIL } from "@/lib/auth/roles";
import { UserRole } from "@/types";

export default function PromoShowcaseBanner() {
  const { isDemo, isGoogleEvaluator, role, switchDemoRole, user } = useAuthContext();
  const { isSwahili } = useLanguage();
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!isDemo || dismissed) return null;

  const rolesList: { id: UserRole; labelSw: string; labelEn: string }[] = [
    { id: "manager", labelSw: "Meneja Mkuu", labelEn: "Manager" },
    { id: "social_worker", labelSw: "Ustawi wa Jamii", labelEn: "Social Worker" },
    { id: "assistant", labelSw: "Msaidizi", labelEn: "Assistant" },
    { id: "viewer", labelSw: "Mtazamaji", labelEn: "Viewer" },
  ];

  return (
    <>
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white px-4 py-2.5 shadow-md border-b border-indigo-700/40 relative z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          {/* Left: Indicator & Description */}
          <div className="flex items-center gap-2.5 flex-wrap justify-center md:justify-start">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-200 font-semibold text-[11px] tracking-wide shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              {isGoogleEvaluator
                ? (isSwahili ? "Google Evaluator Mode" : "Google Evaluator Mode")
                : (isSwahili ? "Mazingira Salama ya Onyesho" : "Demo Showcase Mode")}
            </span>

            <p className="text-slate-200 text-center md:text-left leading-relaxed">
              {isSwahili ? (
                <span>
                  Unajaribu <strong className="text-white font-semibold">CareTrack Enterprise</strong>. Data unayoona ni ya mfano na mabadiliko hayahifadhiwi. Ili kutumia mfumo kwa kituo au taasisi yako,{" "}
                  <span className="text-blue-300 font-medium underline decoration-blue-400/50">wasiliana na Altraware</span>{" "}
                  ili upate database yako ya kipekee na iliyolindwa (PDPC Act 2022).
                </span>
              ) : (
                <span>
                  Exploring <strong className="text-white font-semibold">CareTrack Enterprise</strong>. This is sample data and changes are not saved. To use CareTrack for your center,{" "}
                  <span className="text-blue-300 font-medium underline decoration-blue-400/50">contact Altraware</span>{" "}
                  for your own dedicated, protected database.
                </span>
              )}
            </p>
          </div>

          {/* Right: Role Switcher & Request DB CTA */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-center">
            {/* Role Preview Switcher for evaluators */}
            <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-lg p-0.5 border border-white/10">
              <span className="text-[10px] text-slate-300 px-1.5 font-medium">
                {isSwahili ? "Mtazamo:" : "Role:"}
              </span>
              {rolesList.map((r) => (
                <button
                  key={r.id}
                  onClick={() => switchDemoRole(r.id)}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                    role === r.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                  title={`Jaribu muonekano wa ${r.labelSw}`}
                >
                  {isSwahili ? r.labelSw : r.labelEn}
                </button>
              ))}
            </div>

            {/* Request Database Button */}
            <Button
              size="sm"
              onClick={() => setContactModalOpen(true)}
              className="h-7 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-3 shadow-xs border border-emerald-400/30 flex items-center gap-1.5"
            >
              <Database className="w-3 h-3" />
              <span>{isSwahili ? "Pata CareTrack kwa Kituo Chako" : "Get CareTrack for Your Center"}</span>
            </Button>

            {/* Dismiss banner icon */}
            <button
              onClick={() => setDismissed(true)}
              className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
              title="Funga taarifa hii"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Center Database Request & Altraware Contact Modal */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-slate-200 shadow-2xl p-6">
          <DialogHeader>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-3">
              <Database className="w-6 h-6 text-blue-600" />
            </div>
            <DialogTitle className="text-lg font-bold text-slate-900">
              {isSwahili
                ? "Pata CareTrack kwa Kituo Chako"
                : "Get CareTrack for Your Center"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 leading-relaxed">
              {isSwahili
                ? "Altraware Technologies hukutengenezea mfumo maalum wa CareTrack wenye jina la kituo chako, nembo yako, na data zako zilizolindwa kisheria (Tanzania PDPC Act No. 11 ya 2022)."
                : "Altraware Technologies builds a tailored CareTrack instance with your facility's branding and legally protected data (Tanzania PDPC Act No. 11 of 2022)."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-3">
            <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-100 space-y-1.5">
              <p className="text-xs font-semibold text-blue-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                {isSwahili ? "Faida za Database Mpya ya Kipekee:" : "Dedicated Database Benefits:"}
              </p>
              <ul className="text-[11px] text-blue-800 space-y-1 list-disc list-inside">
                <li>{isSwahili ? "Taarifa zako hazichanganywi na kituo kingine chochote." : "Zero data mixing with external facilities."}</li>
                <li>{isSwahili ? "Uwezo wa kufanya kazi kijijini bila mtandao (Offline-First)." : "Fieldwork offline sync with local IndexedDB."}</li>
                <li>{isSwahili ? "Nembo na barua rasmi za kituo chako (Custom Letterhead & Logo)." : "Official customized letterhead and branding."}</li>
                <li>{isSwahili ? "Mafunzo ya wafanyakazi na usaidizi wa kiufundi masaa 24/7." : "24/7 technical support and staff onboarding."}</li>
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-900">
                {isSwahili ? "Wasiliana na Viongozi wa Mradi (Altraware):" : "Contact Project Leadership (Altraware):"}
              </p>

              <div className="space-y-1.5 text-xs text-slate-700">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <div>
                    <p className="font-bold text-slate-900">David Erick Mwijage</p>
                    <p className="text-[10px] text-slate-500">Technical Lead & Product Owner</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-blue-600">Altraware Technologies</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <div>
                    <p className="font-bold text-slate-900">Clemence Ngunda</p>
                    <p className="text-[10px] text-slate-500">Commercial Lead & Strategy</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold text-blue-600">Altraware Technologies</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex flex-col sm:flex-row gap-2">
                <Button
                  asChild
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs h-9"
                >
                  <a href={`mailto:${CONTACT_EMAIL}?subject=CareTrack kwa Kituo Changu&body=Habari Altraware Technologies,%0D%0A%0D%0ATungependa kupata mfumo wa CareTrack kwa ajili ya kituo/taasisi yetu.%0D%0A%0D%0AJina la kituo:%0D%0AEneo:%0D%0AIdadi ya watoto:%0D%0A`}>
                    <Mail className="w-3.5 h-3.5 mr-1.5" />
                    {isSwahili ? "Tuma Barua Pepe" : "Send Official Email"}
                  </a>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setContactModalOpen(false)}
                  className="w-full text-xs h-9"
                >
                  {isSwahili ? "Funga" : "Close"}
                </Button>
              </div>
              <p className="text-center text-[11px] text-slate-500 pt-1">
                {CONTACT_EMAIL}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
