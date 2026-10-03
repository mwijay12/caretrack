"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Loader2,
  CheckCircle2,
  Globe,
  UserCheck,
  Target,
  Sparkles,
  FileCheck,
  Compass,
  ArrowRightLeft,
  Check,
  Upload,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import LogoUploader from "./LogoUploader";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { CENTER_PRESETS } from "@/lib/firebase/settings";

const centerSchema = z.object({
  centerName: z
    .string()
    .min(2, "Center name is required")
    .max(120, "Name too long"),
  registrationNumber: z.string().max(80, "Registration number too long").optional(),
  centerAddress: z.string().max(250, "Address too long").optional(),
  district: z.string().max(80, "District too long").optional(),
  region: z.string().max(80, "Region too long").optional(),
  centerPhone: z.string().max(40, "Phone number too long").optional(),
  centerEmail: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  website: z.string().max(120, "Website URL too long").optional(),
  founder: z.string().max(100, "Founder name too long").optional(),
  directorName: z.string().max(100, "Director name too long").optional(),
  mission: z.string().max(500, "Mission text too long").optional(),
  vision: z.string().max(500, "Vision text too long").optional(),
  tagline: z.string().max(250, "Tagline too long").optional(),
});

type CenterFormValues = z.infer<typeof centerSchema>;

export default function CenterSettingsTab() {
  const { settings, loading, saving, error, save, uploadLogo, switchPreset } =
    useCenterSettings();

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [switchingPreset, setSwitchingPreset] = useState<string | null>(null);

  const form = useForm<CenterFormValues>({
    resolver: zodResolver(centerSchema),
    defaultValues: {
      centerName: "",
      registrationNumber: "",
      centerAddress: "",
      district: "",
      region: "",
      centerPhone: "",
      centerEmail: "",
      website: "",
      founder: "",
      directorName: "",
      mission: "",
      vision: "",
      tagline: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        centerName: settings.centerName || "",
        registrationNumber: settings.registrationNumber || "",
        centerAddress: settings.centerAddress || "",
        district: settings.district || "",
        region: settings.region || "",
        centerPhone: settings.centerPhone || "",
        centerEmail: settings.centerEmail || "",
        website: settings.website || "",
        founder: settings.founder || "",
        directorName: settings.directorName || "",
        mission: settings.mission || "",
        vision: settings.vision || "",
        tagline: settings.tagline || "",
      });
    }
  }, [settings, form]);

  const handleApplyPreset = async (presetId: string) => {
    try {
      setSwitchingPreset(presetId);
      const ok = await switchPreset(presetId);
      if (ok) {
        const found = CENTER_PRESETS.find((p) => p.id === presetId);
        toast.success(`Active center changed to ${found?.name || "selected center"}!`);
      } else {
        toast.error("Failed to load preset.");
      }
    } catch (err) {
      const e = err as Error;
      toast.error(e.message || "Failed to switch center preset.");
    } finally {
      setSwitchingPreset(null);
    }
  };

  const onSubmit = async (values: CenterFormValues) => {
    setSaveSuccess(false);
    const ok = await save({
      centerName: values.centerName,
      registrationNumber: values.registrationNumber || "",
      centerAddress: values.centerAddress || "",
      district: values.district || "",
      region: values.region || "",
      centerPhone: values.centerPhone || "",
      centerEmail: values.centerEmail || "",
      website: values.website || "",
      founder: values.founder || "",
      directorName: values.directorName || "",
      mission: values.mission || "",
      vision: values.vision || "",
      tagline: values.tagline || "",
    });

    if (ok) {
      setSaveSuccess(true);
      toast.success("Center settings saved successfully!");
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
      {/* ── Top Header Banner with Center Name & Preset Dropdown ── */}
      <div className="p-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-gray-900">
                Center Profile &amp; Identity
              </h2>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs font-semibold">
                {settings?.centerName || "Care Center"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xl">
              Customize your institution&apos;s name, social welfare registration, and logo. All forms, headers, letters, and reports will update dynamically.
            </p>
          </div>
        </div>

        {/* Discreet Quick Preset Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={Boolean(switchingPreset) || saving}
              className="text-xs font-medium border-blue-200 text-blue-700 bg-white hover:bg-blue-50 gap-1.5 shrink-0"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
              {switchingPreset ? "Loading..." : "Quick Demo Presets"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="px-2 py-1.5 text-[11px] font-semibold text-gray-500">
              Select a pre-configured template:
            </div>
            {CENTER_PRESETS.map((preset) => {
              const isSelected = settings?.centerName === preset.settings.centerName;
              return (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset.id)}
                  className="flex items-center justify-between text-xs cursor-pointer"
                >
                  <div className="truncate">
                    <span className="font-semibold block">{preset.shortName}</span>
                    <span className="text-[10px] text-gray-500">{preset.location}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-2" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Logo Uploader Card ── */}
      <Card className="border border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Upload className="w-4 h-4 text-blue-600" />
            Official Center Logo
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Upload your center&apos;s logo. This logo appears on headers, child sponsorship cards, and official statutory PDF reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LogoUploader
            currentLogoURL={settings?.logoURL}
            onUpload={uploadLogo}
            uploading={saving}
          />
        </CardContent>
      </Card>

      {/* ── Details Form ── */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* 1. Basic Identity */}
          <Card className="border border-gray-200 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                Institutional Details &amp; Registration
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Primary registration credentials recognized by the Ministry of Community Development, Gender, Women and Special Groups.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="centerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" />
                        Center / Orphanage Name *
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Upendo Children's Home"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        The official name displayed across the system and official documents.
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="registrationNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5 text-gray-400" />
                        Social Welfare Registration No.
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. DCS/TZ/KGB/2021/048"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-[10px]">
                        Official statutory number issued by Ustawi wa Jamii.
                      </FormDescription>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="directorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        Director / Center In-Charge
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. David Mwijay"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="founder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        Founder / Foundation Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Foundation / Board of Trustees"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* 2. Location & Contact Information */}
          <Card className="border border-gray-200 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                Location &amp; Communication
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Contact information printed on sponsorship letters, WhatsApp appeals, and official dossiers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        District (Wilaya)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Kigamboni / Chamwino / Moshi"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="region"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        Region (Mkoa)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Dar es Salaam / Dodoma / Kilimanjaro"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="centerAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      Physical Address / Plot Location
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Plot 142, Block 15, Kibada Ward, Tanzania"
                        className="text-xs h-9 bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="centerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        Official Phone
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="+255 754 711 218"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="centerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        Official Email
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="info@carecentre.or.tz"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-gray-400" />
                        Website URL
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://carecentre.or.tz"
                          className="text-xs h-9 bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* 3. Mission, Vision & Tagline */}
          <Card className="border border-gray-200 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                Mission, Vision &amp; Motto
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Institutional statements shown in annual donor evaluations and executive summaries.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="tagline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">
                      Center Motto / Tagline
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Bringing hope, education, and loving care to every child."
                        className="text-xs h-9 bg-white"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="mission"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-gray-400" />
                        Center Mission
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="To provide loving residential care, education, and social protection..."
                          className="text-xs resize-none bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vision"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-gray-400" />
                        Center Vision
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="A society where all vulnerable children thrive and reach their potential..."
                          className="text-xs resize-none bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-3 pt-3 border-t">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold h-10 px-5 gap-2 shadow-xs"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving settings…
                    </>
                  ) : saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      Saved Successfully!
                    </>
                  ) : (
                    "Save Center Settings"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
