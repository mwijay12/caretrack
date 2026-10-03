"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Save, X, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PhotoUpload from "./PhotoUpload";
import { updateChild } from "@/lib/firebase/children";
import { uploadChildPhoto } from "@/lib/firebase/storage";
import { Child } from "@/types";
import { cn } from "@/lib/utils";

// ─── Validation Schema ─────────────────────────────────────────────────────────

const editChildSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  admissionDate: z.string().min(1, "Admission date is required"),
  educationLevel: z.string().min(2, "Education level is required").max(100),
  birthPlace: z.string().max(150, "Birth place is too long").optional(),
  familyBackground: z.string().max(3000, "Background is too long").optional(),
  lifeStory: z.string().max(5000, "Life story is too long").optional(),
  healthInfo: z.string().min(2, "Please provide health overview").max(1000),
  status: z.enum(["active", "discharged"]),
  notes: z.string().max(1000).optional(),
});

type EditChildFormValues = z.infer<typeof editChildSchema>;

// ─── FormField Wrapper ─────────────────────────────────────────────────────────

function FormField({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface EditChildFormProps {
  child: Child;
  onSave: (updatedChild: Child) => void;
  onCancel: () => void;
}

export default function EditChildForm({
  child,
  onSave,
  onCancel,
}: EditChildFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<EditChildFormValues>({
    resolver: zodResolver(editChildSchema),
    defaultValues: {
      name: child.name,
      dob: child.dob,
      gender: child.gender,
      admissionDate: child.admissionDate,
      educationLevel: child.educationLevel,
      birthPlace: child.birthPlace || "",
      familyBackground: child.familyBackground || child.notes || "",
      lifeStory: child.lifeStory || "",
      healthInfo: child.healthInfo || "",
      status: child.status,
      notes: child.notes || "",
    },
  });

  const onSubmit = async (data: EditChildFormValues) => {
    setIsSubmitting(true);
    try {
      let photoURL = child.photoURL || "";

      // Upload new photo if selected
      if (photoFile) {
        try {
          toast.loading("Uploading photo...", { id: "edit-photo" });
          photoURL = await uploadChildPhoto(
            photoFile,
            child.id,
            (p) => setUploadProgress(p)
          );
          toast.dismiss("edit-photo");
        } catch {
          toast.dismiss("edit-photo");
          toast.warning("Changes saved, but photo upload failed.");
        }
      }

      const updateData = { ...data, photoURL };
      await updateChild(child.id, updateData);

      const updatedChild: Child = {
        ...child,
        ...updateData,
        updatedAt: new Date().toISOString(),
      };

      toast.success(`${data.name}'s profile has been updated.`);
      onSave(updatedChild);
    } catch (error) {
      const errorObj = error as Error;
      toast.error(errorObj.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Photo column */}
        <div className="lg:col-span-1">
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Profile Photo
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <PhotoUpload
                value={child.photoURL}
                onChange={(file) => setPhotoFile(file)}
                disabled={isSubmitting}
              />
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-3">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground mt-1">
                    {uploadProgress}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Form fields column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal information */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <FormField
                label="Full Name"
                required
                error={errors.name?.message}
              >
                <Input
                  disabled={isSubmitting}
                  className={cn("h-10", errors.name && "border-red-400")}
                  {...register("name")}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Date of Birth"
                  required
                  error={errors.dob?.message}
                >
                  <Input
                    type="date"
                    max={todayStr}
                    disabled={isSubmitting}
                    className={cn("h-10", errors.dob && "border-red-400")}
                    {...register("dob")}
                  />
                </FormField>

                <FormField
                  label="Gender"
                  required
                  error={errors.gender?.message}
                >
                  <Select
                    defaultValue={child.gender}
                    onValueChange={(val) =>
                      setValue(
                        "gender",
                        val as "male" | "female" | "other",
                        { shouldValidate: true }
                      )
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-10",
                        errors.gender && "border-red-400"
                      )}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Admission Date"
                  required
                  error={errors.admissionDate?.message}
                >
                  <Input
                    type="date"
                    max={todayStr}
                    disabled={isSubmitting}
                    className={cn(
                      "h-10",
                      errors.admissionDate && "border-red-400"
                    )}
                    {...register("admissionDate")}
                  />
                </FormField>

                <FormField
                  label="Status"
                  required
                  error={errors.status?.message}
                >
                  <Select
                    defaultValue={child.status}
                    onValueChange={(val) =>
                      setValue(
                        "status",
                        val as "active" | "discharged",
                        { shouldValidate: true }
                      )
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="discharged">Discharged</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </CardContent>
          </Card>

          {/* Health + education */}
          <Card className="border shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700">
                Health & Education
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
                  <FormField
                label="Birthplace (Alizaliwa Wapi)"
                error={errors.birthPlace?.message}
                hint="Hospital, village, ward, district or region where child was born"
              >
                <Input
                  placeholder="e.g. Amana Hospital, Ilala, Dar es Salaam / Mbeya"
                  disabled={isSubmitting}
                  className="h-10"
                  {...register("birthPlace")}
                />
              </FormField>

              <FormField
                label="Education Level"
                required
                error={errors.educationLevel?.message}
              >
                <Input
                  disabled={isSubmitting}
                  className={cn(
                    "h-10",
                    errors.educationLevel && "border-red-400"
                  )}
                  {...register("educationLevel")}
                />
              </FormField>

              <FormField
                label="Health Overview & Medical Notes"
                required
                error={errors.healthInfo?.message}
              >
                <Textarea
                  rows={3}
                  disabled={isSubmitting}
                  className={cn(
                    "resize-none",
                    errors.healthInfo && "border-red-400"
                  )}
                  {...register("healthInfo")}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Child Story & Background Card */}
          <Card className="border shadow-sm border-l-4 border-l-amber-500">
            <CardHeader className="pb-3 bg-amber-50/40">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" /> Child Story &amp; Family Narrative (Hadithi ya Mtoto)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <FormField
                label="Family & Origin Background"
                error={errors.familyBackground?.message}
                hint="Family circumstance, living situation, parents/relatives background before center admission."
              >
                <Textarea
                  placeholder="Detailed background of the child's family and reasons for center admission..."
                  rows={3}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("familyBackground")}
                />
              </FormField>

              <FormField
                label="Structured Life Story & Aspirations"
                error={errors.lifeStory?.message}
                hint="Narrate the child's life journey, strengths, talents, personality, milestones, and dreams."
              >
                <Textarea
                  placeholder="The child's journey, milestones, favorite hobbies, character strengths, dreams..."
                  rows={4}
                  disabled={isSubmitting}
                  className="resize-none"
                  {...register("lifeStory")}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Form actions */}
      <div className="flex items-center justify-end gap-3 pt-2 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-brand-600 hover:bg-brand-700 text-white min-w-[140px]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Changes
            </div>
          )}
        </Button>
      </div>
    </form>
  );
}
