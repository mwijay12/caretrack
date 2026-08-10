"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, User, CheckCircle2, Phone } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const schema = z.object({
  fullName: z.string().min(2, "Name required").max(60),
  role: z.enum(["Caregiver", "Social Worker", "Educator", "Nurse", "Assistant"]),
  phone: z.string().optional().or(z.literal("")),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
});

export type AddStaffFormValues = z.infer<typeof schema>;

interface AddStaffStepProps {
  onComplete: (data: AddStaffFormValues) => Promise<boolean>;
  saving: boolean;
}

export default function AddStaffStep({
  onComplete,
}: AddStaffStepProps) {
  const [created, setCreated] = useState(false);

  const form = useForm<AddStaffFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      role: "Caregiver",
      phone: "",
      email: "",
    },
  });

  const handleSubmit = async (values: AddStaffFormValues) => {
    const ok = await onComplete(values);
    if (ok) {
      setCreated(true);
      toast.success(`Staff member ${values.fullName} added!`);
    }
  };

  if (created) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" />
        <h3 className="text-base font-bold text-gray-800 mb-1">
          Staff Profile Created!
        </h3>
        <p className="text-xs text-muted-foreground">
          You can add more team members from the Staff section on the dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 leading-relaxed">
        💡 Add your first caregiver, educator, social worker, or assistant to the center staff directory.
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          id="add-staff-form"
          className="space-y-3.5"
        >
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-gray-700">
                  Staff Full Name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      {...field}
                      placeholder="e.g. Sarah Jenkins"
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
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-gray-700">
                  Role / Position
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-9 text-xs bg-white">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Caregiver">Caregiver</SelectItem>
                    <SelectItem value="Social Worker">Social Worker</SelectItem>
                    <SelectItem value="Educator">Educator</SelectItem>
                    <SelectItem value="Nurse">Nurse</SelectItem>
                    <SelectItem value="Assistant">Assistant</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="phone"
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
                        placeholder="+1 555-0144"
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
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">
                    Email (Optional)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        {...field}
                        type="email"
                        placeholder="sarah@center.org"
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
    </div>
  );
}
