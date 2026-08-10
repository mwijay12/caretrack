"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Baby, CheckCircle2 } from "lucide-react";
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
  fullName: z.string().min(2, "Name required").max(100),
  dateOfBirth: z.string().optional().or(z.literal("")),
  gender: z.enum(["Male", "Female", "Boy", "Girl", "Other"]),
  admissionDate: z.string().min(1, "Admission date required"),
  educationLevel: z.string().optional().or(z.literal("")),
});

export type AddChildFormValues = z.infer<typeof schema>;

interface AddChildStepProps {
  onComplete: (data: AddChildFormValues) => Promise<boolean>;
  saving: boolean;
}

export default function AddChildStep({
  onComplete,
}: AddChildStepProps) {
  const [added, setAdded] = useState(false);

  const form = useForm<AddChildFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      dateOfBirth: "",
      gender: "Boy",
      admissionDate: new Date().toISOString().slice(0, 10),
      educationLevel: "Primary School",
    },
  });

  const handleSubmit = async (values: AddChildFormValues) => {
    const ok = await onComplete(values);
    if (ok) {
      setAdded(true);
      toast.success(`${values.fullName} added successfully!`);
    }
  };

  if (added) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" />
        <h3 className="text-base font-bold text-gray-800 mb-1">
          Child Profile Registered!
        </h3>
        <p className="text-xs text-muted-foreground">
          You can add more children, photos, and health history from the Children page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 leading-relaxed">
        💡 Register your first child to explore CareTrack&apos;s timeline events, education tracking, and AI progress narratives.
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          id="add-child-form"
          className="space-y-3.5"
        >
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-gray-700">
                  Child&apos;s Full Name <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Baby className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      {...field}
                      placeholder="e.g. Leo David"
                      className="pl-10 h-9 text-xs border-gray-200"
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
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">
                    Gender
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-9 text-xs bg-white">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Boy">Boy / Male</SelectItem>
                      <SelectItem value="Girl">Girl / Female</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="educationLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">
                    Education Level
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g. Primary Grade 3"
                      className="h-9 text-xs border-gray-200"
                    />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">
                    Date of Birth
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="date"
                      className="h-9 text-xs border-gray-200"
                    />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="admissionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">
                    Admission Date <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="date"
                      className="h-9 text-xs border-gray-200"
                    />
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
