"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ShieldCheck,
  Lock,
  Clock,
  FileText,
  UserCheck,
  BookOpen,
  CheckCircle2,
  Loader2,
  Scale,
  FileKey,
  AlertTriangle,
  Building2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCenterSettings } from "@/hooks/useCenterSettings";

const pdpcSchema = z.object({
  pdpcRegistrationNumber: z
    .string()
    .max(80, "Registration number is too long")
    .optional(),
  dataProtectionOfficer: z
    .string()
    .min(2, "DPO name is required")
    .max(100, "Name too long"),
  dpoContact: z
    .string()
    .min(5, "Contact info is required")
    .max(80, "Contact too long"),
  retentionPeriod: z
    .string()
    .min(3, "Retention period is required")
    .max(100, "Retention period too long"),
  lawfulBasis: z
    .string()
    .min(5, "Lawful basis is required")
    .max(200, "Lawful basis too long"),
  retentionPolicySummary: z
    .string()
    .max(600, "Summary too long")
    .optional(),
  pdpcCompliant: z.boolean(),
});

type PDPCFormValues = z.infer<typeof pdpcSchema>;

export default function PDPCSettingsTab() {
  const { settings, loading, saving, error, save } = useCenterSettings();
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [language, setLanguage] = useState<"en" | "sw">("sw");

  const form = useForm<PDPCFormValues>({
    resolver: zodResolver(pdpcSchema),
    defaultValues: {
      pdpcRegistrationNumber: "PDPC/TZ/2024/00842",
      dataProtectionOfficer: "David Mwijay",
      dpoContact: "+255 754 711 218",
      retentionPeriod: "7 years post-discharge / Until child attains 21 years",
      lawfulBasis: "Section 30, PDPA 2022 — Statutory Child Protection & Legal Custody Mandate",
      retentionPolicySummary: "Under the Tanzania Personal Data Protection Act 2022 & Law of the Child Act 2009, child records are kept confidential during custody and retained for 7 years post-discharge before secure archiving.",
      pdpcCompliant: true,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        pdpcRegistrationNumber: settings.pdpcRegistrationNumber || "PDPC/TZ/2024/00842",
        dataProtectionOfficer: settings.dataProtectionOfficer || settings.directorName || "Center DPO",
        dpoContact: settings.dpoContact || settings.centerPhone || "+255 754 711 218",
        retentionPeriod: settings.retentionPeriod || "7 years post-discharge / Until child attains 21 years",
        lawfulBasis: settings.lawfulBasis || "Section 30, PDPA 2022 — Statutory Child Protection & Legal Custody Mandate",
        retentionPolicySummary: settings.retentionPolicySummary || "Under the Tanzania Personal Data Protection Act 2022 & Law of the Child Act 2009, child records are kept confidential during custody and retained for 7 years post-discharge before secure archiving.",
        pdpcCompliant: settings.pdpcCompliant ?? true,
      });
    }
  }, [settings, form]);

  const onSubmit = async (values: PDPCFormValues) => {
    setSaveSuccess(false);
    const ok = await save({
      pdpcRegistrationNumber: values.pdpcRegistrationNumber || "",
      dataProtectionOfficer: values.dataProtectionOfficer,
      dpoContact: values.dpoContact,
      retentionPeriod: values.retentionPeriod,
      lawfulBasis: values.lawfulBasis,
      retentionPolicySummary: values.retentionPolicySummary || "",
      pdpcCompliant: values.pdpcCompliant,
    });

    if (ok) {
      setSaveSuccess(true);
      toast.success("Vigezo vya PDPC vimehifadhiwa kikamilifu!");
      setTimeout(() => setSaveSuccess(false), 3000);
    } else if (error) {
      toast.error(error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 w-full max-w-5xl">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* ── Top Statutory Notice Banner (Clean Blue & White) ── */}
      <div className="p-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-gray-900">
                Tanzania PDPC Compliance &amp; Child Data Governance
              </h2>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs font-semibold">
                PDPA 2022 Active
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
              Sheria ya Ulinzi wa Taarifa Binafsi Na. 11 ya Mwaka 2022 &amp; Kanuni za Ulinzi wa Watoto. Taarifa za watoto yatima ni Sensitive Personal Data.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setShowPolicyModal(true)}
          className="text-xs font-semibold border-blue-200 text-blue-700 bg-white hover:bg-blue-50 gap-1.5 shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5 text-blue-600" />
          Sera &amp; Mwongozo Rasmi
        </Button>
      </div>

      {/* ── Statutory Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-gray-900 block text-xs">Ulinzi wa Siri (Confidentiality)</span>
            <span className="text-[11px] text-muted-foreground">Taarifa zimefungwa na haziwezi kupewa wahisani bila idhini ya DPO na Ustawi.</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-gray-900 block text-xs">Muda wa Kuhifadhi (Retention)</span>
            <span className="text-[11px] text-muted-foreground">Kipindi cha malezi + miaka 7 baada ya mtoto kuondoka kabla ya encrypted archive.</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-gray-900 block text-xs">Ukaguzi wa Kisheria (Audit Logs)</span>
            <span className="text-[11px] text-muted-foreground">Kila mtumishi anayetazama au kupakua rekodi anarekodiwa moja kwa moja.</span>
          </div>
        </div>
      </div>

      {/* ── PDPC Configuration Form ── */}
      <Card className="border border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-blue-600" />
            Vigezo vya PDPC &amp; Sera ya Uhifadhi wa Kumbukumbu (Data Retention)
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Weka maelezo ya Afisa Msimamizi wa Faragha (DPO) na muda rasmi wa kukaa na kumbukumbu za watoto kwa kituo hiki.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Registration No & Lawful Basis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="pdpcRegistrationNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <FileKey className="w-3.5 h-3.5 text-gray-400" />
                        Namba ya Usajili PDPC (Commission Reg No.)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. PDPC/TZ/2024/00842"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        Namba uliyopewa na Tume ya Ulinzi wa Taarifa Binafsi (PDPC).
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lawfulBasis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5 text-gray-400" />
                        Msingi wa Kisheria wa Kuchakata Taarifa (Lawful Basis)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Section 30, PDPA 2022 — Child Protection & Welfare Mandate"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        Sababu ya kisheria inayoruhusu kituo kuwa na taarifa za watoto.
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* DPO Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dataProtectionOfficer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        Afisa Msimamizi wa Faragha (Data Protection Officer)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Jina kamili la DPO / Mkuu wa Kituo"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        Mtu anayewajibika kujibu maombi ya ukaguzi na ulinzi wa taarifa.
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dpoContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-gray-400" />
                        Mawasiliano ya DPO (Simu / Barua Pepe)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="+255 754 711 218 / dpo@center.or.tz"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        Namba au email ya dharura kwa masuala ya faragha ya watoto.
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Retention Period */}
              <FormField
                control={form.control}
                name="retentionPeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600" />
                      Muda Rasmi wa Kuhifadhi Taarifa (Retention Schedule)
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Miaka 7 baada ya mtoto kuondoka / Hadi mtoto afikishe miaka 21"
                        className="text-xs h-9 bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="text-[10px]">
                      Kulingana na Sheria ya Mtoto (2009) na PDPA (2022), rekodi za matibabu, masomo na malezi huhifadhiwa kwa muda maalum kabla ya kufungwa salama.
                    </FormDescription>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Retention Policy Summary */}
              <FormField
                control={form.control}
                name="retentionPolicySummary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-gray-400" />
                      Maelezo ya Sera ya Uhifadhi na Utupaji wa Kumbukumbu (Disposal Policy)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Eleza jinsi kituo kinavyotunza mafaili ya mtoto akiwa kituoni, baada ya kuhitimu, na utaratibu wa kuweka kumbukumbu za kudumu..."
                        className="text-xs resize-none bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Submit button */}
              <div className="flex items-center gap-3 pt-3 border-t">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold h-10 px-5 gap-2 shadow-xs"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Inahifadhi vigezo vya PDPC…
                    </>
                  ) : saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      Vigezo Vimehifadhiwa Salama!
                    </>
                  ) : (
                    "Hifadhi Vigezo vya PDPC"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* ── Interactive PDPC Statutory Guidance & Policy Dialog (Clean Blue/White) ── */}
      <Dialog open={showPolicyModal} onOpenChange={setShowPolicyModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white">
          <DialogHeader>
            <div className="flex items-center justify-between pb-2 border-b">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <DialogTitle className="text-base font-bold text-gray-900">
                    {language === "sw"
                      ? "Mwongozo wa PDPC: Ulinzi wa Taarifa za Watoto Kituoni"
                      : "PDPC Guidance: Protection of Children's Personal Data"}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground">
                    Tanzania Personal Data Protection Act, No. 11 of 2022
                  </DialogDescription>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setLanguage("sw")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    language === "sw" ? "bg-white shadow-xs text-blue-700 font-bold" : "text-slate-600"
                  }`}
                >
                  Kiswahili
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    language === "en" ? "bg-white shadow-xs text-blue-700 font-bold" : "text-slate-600"
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </DialogHeader>

          {language === "sw" ? (
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed pt-2">
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200">
                <p className="font-semibold text-blue-950 mb-1">
                  1. Ulinzi Maalum kwa Taarifa za Watoto (Kifungu cha 30)
                </p>
                <p className="text-blue-900">
                  Sheria ya Ulinzi wa Taarifa Binafsi inakataza kuchakata taarifa za mtoto bila idhini ya wazazi, walezi wa kisheria, au amri ya Idara ya Ustawi wa Jamii. Taarifa za watoto yatima huchukuliwa kama taarifa nyeti zenye ulinzi wa daraja la juu.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-900 text-sm">2. Kanuni 8 za Ulinzi wa Taarifa Chini ya PDPC:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">A. Uhalali na Uwazi</span>
                    <span className="text-[11px] text-slate-600">Taarifa zinakusanywa kwa mujibu wa sheria na kwa uwazi kwa mlezi/Ustawi.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">B. Malengo Maalum (Purpose)</span>
                    <span className="text-[11px] text-slate-600">Kutunza mtoto, afya, malezi na elimu; si kwa matumizi ya biashara au mitandao bila idhini.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">C. Uchache wa Taarifa (Minimization)</span>
                    <span className="text-[11px] text-slate-600">Kusanya tu taarifa zinazohitajika moja kwa moja kwa ajili ya usalama wa mtoto.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">D. Usahihi (Accuracy)</span>
                    <span className="text-[11px] text-slate-600">Hakikisha taarifa za mtoto (jina, umri, afya) zinasasishwa mara moja pale zinapobadilika.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">E. Muda wa Kuhifadhi (Retention)</span>
                    <span className="text-[11px] text-slate-600">Kukaa na taarifa wakati mtoto akiwa kituoni na miaka 7 baada ya kuondoka kabla ya kuziweka archive.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">F. Usalama &amp; Siri (Confidentiality)</span>
                    <span className="text-[11px] text-slate-600">Kuzuia wafanyakazi au wageni kusambaza mafaili ya mtoto bila ruhusa ya DPO.</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <p className="font-semibold mb-1 flex items-center gap-1.5 text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  3. Adhabu za Kisheria Chini ya Kifungu cha 60:
                </p>
                <p className="text-[11px]">
                  Kuvujisha taarifa nyeti za watoto, kupiga picha na kuzituma bila kibali, au kuiba data kunavutia faini ya hadi <strong>TZS 100,000,000</strong> au kifungo gerezani kwa mujibu wa Sheria ya PDPA 2022.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed pt-2">
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200">
                <p className="font-semibold text-blue-950 mb-1">
                  1. Heightened Child Data Protection (Section 30)
                </p>
                <p className="text-blue-900">
                  The Personal Data Protection Act 2022 strictly prohibits processing a child&apos;s personal records without verifiable consent from parents, legal guardians, or statutory authorization by the Department of Social Welfare.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-900 text-sm">2. Core Principles for Children&apos;s Institutions:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">A. Lawfulness &amp; Fairness</span>
                    <span className="text-[11px] text-slate-600">Data gathered strictly for institutional care and child welfare protection.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">B. Purpose Limitation</span>
                    <span className="text-[11px] text-slate-600">No unauthorized donor exploitation, media sharing, or public exposure.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">C. Data Retention Schedule</span>
                    <span className="text-[11px] text-slate-600">Active tenure + 7 years post-discharge statutory retention before encrypted archival.</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 block text-[11px]">D. Accountability &amp; Audit</span>
                    <span className="text-[11px] text-slate-600">Every staff access, export, or download is cryptographically logged with user identity.</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <p className="font-semibold mb-1 flex items-center gap-1.5 text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  3. Statutory Penalties (Section 60):
                </p>
                <p className="text-[11px]">
                  Unlawful disclosure, sharing, or commercialization of children&apos;s personal profiles carries administrative fines of up to <strong>TZS 100,000,000</strong> and statutory criminal prosecution under Tanzanian law.
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-3 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPolicyModal(false)}
              className="text-xs"
            >
              Funga Mwongozo (Close)
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
