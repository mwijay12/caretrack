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
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        centerName: settings.centerName || "",
        centerAddress: settings.centerAddress || "",
        centerPhone: settings.centerPhone || "",
        centerEmail: settings.centerEmail || "",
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
      <div className="space-y-6 max-w-2xl">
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
    <div className="space-y-6 max-w-2xl">
      {/* Logo upload card */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-500" />
            Center Logo
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            This logo will appear on report headers, exports, and previews.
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
            Organization Details
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            These details auto-populate into report templates and official exports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && !saving && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}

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
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Center Name *
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          {...field}
                          placeholder="e.g. Al Noor Children's Home"
                          className="pl-10 h-10 text-sm border-gray-200 focus:border-brand-400"
                          disabled={saving}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Address */}
              <FormField
                control={form.control}
                name="centerAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Center Address
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <Textarea
                          {...field}
                          placeholder="123 Main Street, City, Country"
                          rows={2}
                          className="pl-10 text-sm border-gray-200 focus:border-brand-400 resize-none"
                          disabled={saving}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Phone & Email Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="centerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">
                        Official Phone
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            {...field}
                            placeholder="+1 234 567 8900"
                            className="pl-10 h-10 text-sm border-gray-200 focus:border-brand-400"
                            disabled={saving}
                          />
                        </div>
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
                      <FormLabel className="text-sm font-medium text-gray-700">
                        Official Email
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            {...field}
                            placeholder="info@center.org"
                            className="pl-10 h-10 text-sm border-gray-200 focus:border-brand-400"
                            disabled={saving}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold h-10 px-6"
                >
                  {saving ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </div>
                  ) : saveSuccess ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved!
                    </div>
                  ) : (
                    "Save Center Info"
                  )}
                </Button>

                {form.formState.isDirty && !saving && (
                  <button
                    type="button"
                    onClick={() =>
                      form.reset({
                        centerName: settings?.centerName || "",
                        centerAddress: settings?.centerAddress || "",
                        centerPhone: settings?.centerPhone || "",
                        centerEmail: settings?.centerEmail || "",
                      })
                    }
                    className="text-xs text-muted-foreground hover:text-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
