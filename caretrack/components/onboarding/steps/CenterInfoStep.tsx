"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, MapPin, Phone, Mail } from "lucide-react";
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
import { sanitizeFormData } from "@/lib/utils/sanitizer";

const schema = z.object({
  centerName: z.string().min(2, "Center name required").max(100),
  centerAddress: z.string().max(300).optional().or(z.literal("")),
  centerPhone: z.string().max(30).optional().or(z.literal("")),
  centerEmail: z.string().email("Invalid email").optional().or(z.literal("")),
});

export type CenterInfoFormValues = z.infer<typeof schema>;

interface CenterInfoStepProps {
  onComplete: (data: CenterInfoFormValues) => Promise<void>;
  saving: boolean;
}

export default function CenterInfoStep({
  onComplete,
}: CenterInfoStepProps) {
  const form = useForm<CenterInfoFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      centerName: "",
      centerAddress: "",
      centerPhone: "",
      centerEmail: "",
    },
  });

  const handleSubmit = async (values: CenterInfoFormValues) => {
    const sanitized = sanitizeFormData(values);
    await onComplete(sanitized);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        id="center-info-form"
        className="space-y-3.5"
      >
        <FormField
          control={form.control}
          name="centerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold text-gray-700">
                Center Name <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    {...field}
                    placeholder="e.g. Hope Horizon Children's Center"
                    className="pl-10 h-9 text-xs border-gray-200"
                  />
                </div>
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="centerAddress"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold text-gray-700">
                Center Address
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <Textarea
                    {...field}
                    placeholder="Street, City, Postal Code"
                    className="pl-10 text-xs border-gray-200 resize-none min-h-[60px]"
                  />
                </div>
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="centerPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-gray-700">
                  Phone Number
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      {...field}
                      placeholder="+1 (555) 019-2834"
                      className="pl-10 h-9 text-xs border-gray-200"
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="centerEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-gray-700">
                  Center Email
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      {...field}
                      type="email"
                      placeholder="info@hopehorizon.org"
                      className="pl-10 h-9 text-xs border-gray-200"
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
}
