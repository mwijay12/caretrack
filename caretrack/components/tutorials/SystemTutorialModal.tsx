"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  UserPlus,
  Users,
  Target,
  Stethoscope,
  Boxes,
  FileText,
  Wifi,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  PlayCircle,
  Building2,
  Shield,
  Layers,
} from "lucide-react";
import { ROUTES } from "@/constants";

interface SystemTutorialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface TutorialStep {
  id: string;
  titleSwahili: string;
  titleEnglish: string;
  category: string;
  icon: React.ElementType;
  badgeColor: string;
  summary: string;
  descriptionSwahili: string;
  actionItems: string[];
  recommendedRole: string;
  quickRoute: string;
  routeLabel: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "child-admission",
    titleSwahili: "1. Usajili wa Mtoto Mpya (Child Admission)",
    titleEnglish: "Child Admission & Biodata Registry",
    category: "Child Welfare",
    icon: UserPlus,
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    summary: "Jinsi ya kumsajili mtoto mpya, kupakia picha, na kuweka taarifa zake za asili na shule.",
    descriptionSwahili:
      "Mfumo wa CareTrack unamwezesha Afisa Ustawi wa Jamii au Meneja kumsajili mtoto kwa kuingiza Jina Kamili, Tarehe ya Kuzaliwa (DOB), Mahali alikozaliwa, Hali ya Wazazi/Ukoo, na Kiwango cha Elimu (Sunray Nursery, Primary, au Sekondari).",
    actionItems: [
      "Bofya kitufe cha '+ New Child' au nenda sehemu ya 'Children'.",
      "Jaza taarifa za kimsingi (Jina, Jinsia, Tarehe ya Kuzaliwa, Tarehe ya Kupokelewa).",
      "Pakia picha safi ya mtoto na uweke maelezo ya afya na historia ya familia.",
      "Hifadhi rekodi; mtoto ataonekana mara moja kwenye orodha kuu na takwimu za kituo.",
    ],
    recommendedRole: "Social Worker / Manager",
    quickRoute: ROUTES.CHILDREN,
    routeLabel: "Nenda Orodha ya Watoto (Children List)",
  },
  {
    id: "care-plans",
    titleSwahili: "2. Mpango Binafsi wa Malezi (Care Plans)",
    titleEnglish: "Individual Child Care Plans & Milestones",
    category: "Case Management",
    icon: Target,
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    summary: "Kuweka malengo ya kitaaluma, kiafya, na kisaikolojia kwa kila mtoto.",
    descriptionSwahili:
      "Kila mtoto anapaswa kuwa na Mpango wa Malezi (Care Plan) unaofuatilia maendeleo yake ya masomo (Sunray School), nidhamu, afya, stadi za maisha (Life Skills), na hatua za kuelekea kuunganishwa na familia au mafunzo ya ufundi stadi.",
    actionItems: [
      "Fungua sehemu ya 'Care Plans' kutoka kwenye menyu.",
      "Chagua mtoto anayehusika na weka jina la mpango (mf. Mpango wa Elimu na Afya 2026).",
      "Orodhesha malengo 3-4 (Taaluma, Afya, Malezi ya Kisaikolojia, Stadi za Kazi).",
      "Weka tarehe ya mapitio (Quarterly Case Review) na jina la Afisa anayesimamia.",
    ],
    recommendedRole: "Senior Social Worker (David Mwijay)",
    quickRoute: ROUTES.CARE_PLANS,
    routeLabel: "Fungua Mipango ya Malezi (Care Plans)",
  },
  {
    id: "healthcare",
    titleSwahili: "3. Kliniki & Rekodi za Afya (Healthcare & Clinic)",
    titleEnglish: "Pediatric Clinic Logs & Immunization",
    category: "Medical Services",
    icon: Stethoscope,
    badgeColor: "bg-rose-100 text-rose-800 border-rose-200",
    summary: "Kurekodi matibabu ya daktari, chanjo za watoto wachanga, na vipimo vya mara kwa mara.",
    descriptionSwahili:
      "Daktari wa Kituo (Dr. Grace Mrema) na wauguzi wanaweza kurekodi vipimo vya watoto (Joto la mwili, Uzito, Urefu, Shinikizo la damu), dawa zilizotolewa (Prescriptions), na tarehe za chanjo au kurudia kliniki.",
    actionItems: [
      "Nenda kwenye sehemu ya 'Healthcare' au fungua faili la mtoto.",
      "Bofya 'Log Clinic Visit' na uchague sababu ya matibabu au ukaguzi wa kawaida.",
      "Weka vipimo vya afya (Vitals: Temperature, Weight, Blood Pressure).",
      "Andika dawa zilizotolewa na maelekezo ya matumizi kwa Mama Mlezi (House Mother).",
    ],
    recommendedRole: "Medical Officer / Doctor",
    quickRoute: ROUTES.HEALTHCARE,
    routeLabel: "Fungua Kliniki ya Afya (Healthcare Desk)",
  },
  {
    id: "staff-roles",
    titleSwahili: "4. Wafanyakazi & Majukumu (Staff & Role Governance)",
    titleEnglish: "Staff Management & Access Control",
    category: "Administration",
    icon: Users,
    badgeColor: "bg-purple-100 text-purple-800 border-purple-200",
    summary: "Kusajili wafanyakazi, akina mama walezi, na kugawa mamlaka (Manager, Social Worker, Assistant).",
    descriptionSwahili:
      "Mfumo unatofautisha majukumu: Meneja (Madam Upendo Ngoda & Emmanuel) anamiliki kila kitu; Afisa Ustawi (David Mwijay) anasimamia watoto, ripoti, na ustawi; Akina Mama Walezi (Mama Beatrice, Mama Hadija) wanasimamia bweni, chakula, na mahudhurio.",
    actionItems: [
      "Nenda 'Staff' na ubofye 'Add Staff Member'.",
      "Weka jina, kitengo (Bweni Block 15, Jikoni, Shuleni), namba ya simu, na mkataba.",
      "Weka jukumu (Role: Manager / Social Worker / Assistant).",
      "Kwenye 'Settings > Accounts', fungulia akaunti ya kuingia mfumo kwa kutumia barua pepe.",
    ],
    recommendedRole: "Center Manager / Founder",
    quickRoute: ROUTES.STAFF,
    routeLabel: "Usimamizi wa Wafanyakazi (Staff List)",
  },
  {
    id: "pantry-stock",
    titleSwahili: "5. Stoo & Vyakula vya Jikoni (Pantry Consumables)",
    titleEnglish: "Consumables Pantry & Deficit Alerts",
    category: "Operations",
    icon: Boxes,
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    summary: "Kufuatilia akiba ya chakula (Mchele, Unga, Maharage, Mafuta, Chumvi) na tahadhari za uhaba.",
    descriptionSwahili:
      "Msimamizi wa Stoo (Rashid Ally) anarekodi kupokelewa kwa vyakula na vifaa vya usafi, matumizi ya jikoni kila siku, na mfumo unatoa tahadhari (Low Stock Alert) pale akiba inapopungua chini ya kiwango cha chini (Minimum Threshold).",
    actionItems: [
      "Fungua sehemu ya 'Stock & Inventory'.",
      "Tazama bidhaa zilizopo stoo na angalia kama kuna tahadhari ya uhaba wa chumvi au sabuni.",
      "Bofya 'Restock / Adjust' unapopokea msaada wa chakula au manunuzi mapya.",
      "Oanisha mahitaji ya kituo na orodha ya wafadhili (Donation Pledges).",
    ],
    recommendedRole: "Storekeeper / Assistant",
    quickRoute: ROUTES.STOCK,
    routeLabel: "Fungua Stoo ya Vyakula (Pantry Stock)",
  },
  {
    id: "official-reports",
    titleSwahili: "6. Ripoti za PDF & Wafadhili (Official PDF Reports)",
    titleEnglish: "Custom Report Designer, Signatures & PDF Export",
    category: "Reporting",
    icon: FileText,
    badgeColor: "bg-indigo-100 text-indigo-800 border-indigo-200",
    summary: "Kubuni ripoti rasmi zenye mihuri, sahihi za uongozi, na takwimu safi za kituo.",
    descriptionSwahili:
      "CareTrack ina mfumo wa kisasa wa 'PDF Designer' unaowezesha kuchagua rangi za kituo, kuweka mihuri rasmi (Official Seal), kuweka saini za Madam Upendo Nelson Ngoda na David Mwijay, na kuchapa ripoti safi kwa ajili ya Serikali, Bodi, au Wafadhili.",
    actionItems: [
      "Fungua 'Reports' na ubofye 'Launch PDF Designer & Builder'.",
      "Chagua aina ya ripoti (Executive Board Report, Government Audit, au Social Worker Dossier).",
      "Rekebisha kichwa cha habari, maelezo ya nyongeza, na chagua mandhari (Colors & Theme).",
      "Bofya 'Download PDF' au 'Print' kupata ripoti rasmi iliyosainiwa na kupigwa muhuri.",
    ],
    recommendedRole: "Manager / Social Worker",
    quickRoute: ROUTES.REPORTS,
    routeLabel: "Tengeneza Ripoti Rasmi (PDF Reports)",
  },
  {
    id: "offline-sync",
    titleSwahili: "7. Kufanya Kazi Bila Mtandao (Offline & Sync Queue)",
    titleEnglish: "Offline Mode & Real-time Background Sync",
    category: "Technology",
    icon: Wifi,
    badgeColor: "bg-cyan-100 text-cyan-800 border-cyan-200",
    summary: "Mfumo unafanya kazi kikamilifu hata mtandao wa intaneti unapokatika.",
    descriptionSwahili:
      "Unapokuwa huna bando au umeme umekatika, unaweza kuendelea kusajili watoto, kurekodi kliniki, na kuandika ripoti. Mfumo unahifadhi kila kitu salama kwenye kifaa chako (IndexedDB) na kutuma Firebase mara mtandao unaporudi!",
    actionItems: [
      "Tazama kiashiria cha 'Offline Queue' kilicho chini ya mfumo.",
      "Kazi zote unazofanya zikiwa offline zitawekwa kwenye foleni salama.",
      "Mtandao ukirudi, mfumo unajisawazisha kiotomatiki (Auto-Sync).",
      "Kwenye 'Sync Status', unaweza kubofya 'Sync Now' kulazimisha kusafirisha data.",
    ],
    recommendedRole: "All Staff Members",
    quickRoute: ROUTES.DASHBOARD,
    routeLabel: "Rudi kwenye Dashibodi Kuu (Dashboard)",
  },
];

export default function SystemTutorialModal({
  open,
  onOpenChange,
}: SystemTutorialModalProps) {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const step = TUTORIAL_STEPS[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === TUTORIAL_STEPS.length - 1;

  const handleNext = () => {
    if (!isLast) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleJumpToSection = () => {
    onOpenChange(false);
    router.push(step.quickRoute);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden rounded-3xl border-0 shadow-2xl bg-white max-h-[90vh] flex flex-col">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-5 sm:p-6 shrink-0 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-white/25 text-white border-white/30 text-[10px] uppercase font-bold">
                    Mwongozo wa Mfumo
                  </Badge>
                  <span className="text-xs text-blue-200 font-bold">
                    Hatua ya {currentStepIndex + 1} kati ya {TUTORIAL_STEPS.length}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight mt-0.5">
                  CareTrack &bull; Jinsi ya Kuitumia (System Tutorials)
                </h2>
              </div>
            </div>
          </div>

          {/* Step Progress Pills */}
          <div className="flex items-center gap-1.5 mt-4 overflow-x-auto pb-1 no-scrollbar">
            {TUTORIAL_STEPS.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentStepIndex
                    ? "w-8 bg-white"
                    : idx < currentStepIndex
                    ? "w-4 bg-emerald-400"
                    : "w-3 bg-white/30 hover:bg-white/50"
                }`}
                title={s.titleSwahili}
              />
            ))}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-5">
          {/* Active Step Title & Category */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className={`${step.badgeColor} text-[10px] font-bold`}>
                  {step.category}
                </Badge>
                <span className="text-xs text-slate-500 font-semibold">
                  Msimamizi: <strong className="text-slate-800">{step.recommendedRole}</strong>
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {step.titleSwahili}
              </h3>
              <p className="text-xs text-slate-500 font-medium">{step.titleEnglish}</p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-xs">
              <step.icon className="w-6 h-6" />
            </div>
          </div>

          {/* Description Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
            <p className="font-medium">{step.descriptionSwahili}</p>
          </div>

          {/* Actionable Step-by-Step Checklist */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Hatua za Kufanya kwa Vitendo (Action Checklist):
            </h4>
            <div className="space-y-2">
              {step.actionItems.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs hover:border-blue-300 transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrev}
              disabled={isFirst}
              className="text-xs font-semibold rounded-xl cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Nyuma (Prev)
            </Button>

            {!isLast ? (
              <Button
                size="sm"
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Inayofuata (Next)
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => onOpenChange(false)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Tayari Nimeelewa! (Finish)
                <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
              </Button>
            )}
          </div>

          {/* Jump to section action */}
          <Button
            onClick={handleJumpToSection}
            variant="ghost"
            size="sm"
            className="text-xs font-bold text-blue-700 hover:text-blue-800 hover:bg-blue-50 rounded-xl cursor-pointer"
          >
            {step.routeLabel} &rarr;
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
