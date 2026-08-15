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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import LogoUploader from "./LogoUploader";
import { useCenterSettings } from "@/hooks/useCenterSettings";

const centerSchema = z.object({
  centerName: z
    .string()
    .min(2, "Center name is required")
    .max(100, "Name too long"),
  centerAddress: z.string().max(200, "Address too long").optional(),
  centerPhone: z.string().max(30, "Phone number too long").optional(),
  centerEmail: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  website: z.string().max(100, "Website URL too long").optional(),
  founder: z.string().max(100, "Founder name too long").optional(),
  mission: z.string().max(500, "Mission text too long").optional(),
  vision: z.string().max(500, "Vision text too long").optional(),
  tagline: z.string().max(200, "Tagline too long").optional(),
});

type CenterFormValues = z.infer<typeof centerSchema>;

export default function CenterSettingsTab() {
  const { settings, loading, saving, error, save, uploadLogo } =
    useCenterSettings();

  const [saveSuccess, setSaveSuccess] = useState(false);

  const form = useForm<CenterFormValues>({
    resolver: zodResolver(centerSchema),
    defaultValues: {
      centerName: "",
      centerAddress: "",
      centerPhone: "",
      centerEmail: "",
      website: "",
      founder: "",
      mission: "",
      vision: "",
      tagline: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        centerName: settings.centerName || "",
        centerAddress: settings.centerAddress || "",
        centerPhone: settings.centerPhone || "",
        centerEmail: settings.centerEmail || "",
        website: settings.website || "https://jerusalem.or.tz",
        founder: settings.founder || "Madam Upendo Nelson Ngoda",
        mission:
          settings.mission ||
          "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.",
        vision:
          settings.vision ||
          "To be home where children living in difficult situations get a chance of starting the new life from early childhood.(new life ,new beggining)",
        tagline:
          settings.tagline ||
          "Bringing hope and new beginnings to every child in need. You're the hope of others.",
      });
    }
  }, [settings, form]);

  const onSubmit = async (values: CenterFormValues) => {
    setSaveSuccess(false);
    const ok = await save({
      centerName: values.centerName,
      centerAddress: values.centerAddress || "",
      centerPhone: values.centerPhone || "",
      centerEmail: values.centerEmail || "",
      website: values.website || "",
      founder: values.founder || "",
      mission: values.mission || "",
      vision: values.vision || "",
      tagline: values.tagline || "",
    });

    if (ok) {
      setSaveSuccess(true);
      toast.success("Center settings updated!");
      setTimeout(() => setSaveSuccess(false), 3000);
    } else if (error) {
      toast.error(error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-40 bg-gray-100 rounded-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Logo upload card */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-500" />
            Center Logo &amp; Identity
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            This logo will appear on official report headers, documents, and exports.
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

      {/* Details Form Card */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-500" />
            Organization &amp; Center Profile
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Official details for Jerusalem Children&apos;s Home Foundation used on generated documents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              {/* Center Name */}
              <FormField
                control={form.control}
                name="centerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-gray-400" />
                      Center / Organization Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Jerusalem Children's Home Foundation"
                        className="text-xs h-9"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Founder & Website */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="founder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        Founder Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Madam Upendo Nelson Ngoda"
                          className="text-xs h-9"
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
                        Official Website
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://jerusalem.or.tz"
                          className="text-xs h-9"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Phone and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="centerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="+255 754 711 218"
                          className="text-xs h-9"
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
                        Contact Email
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="jjcjerusalem@gmail.com"
                          className="text-xs h-9"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Address */}
              <FormField
                control={form.control}
                name="centerAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      Physical Address
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        rows={2}
                        placeholder="Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania"
                        className="text-xs resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Mission & Vision */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <FormField
                  control={form.control}
                  name="mission"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-gray-400" />
                        Center Mission
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="To offer a favourable living condition, together with accessibility of welfare services..."
                          className="text-xs resize-none"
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
                          placeholder="To be home where children living in difficult situations get a chance of starting the new life..."
                          className="text-xs resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Tagline */}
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
                        placeholder="Bringing hope and new beginnings to every child in need. You're the hope of others."
                        className="text-xs h-9"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Submit button */}
              <div className="flex items-center gap-3 pt-3">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold h-9 px-4 gap-2 shadow-xs"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving changes…
                    </>
                  ) : saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      Saved Successfully!
                    </>
                  ) : (
                    "Save Center Settings"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
